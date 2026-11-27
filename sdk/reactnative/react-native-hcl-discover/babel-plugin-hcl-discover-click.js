module.exports = function ({ types: t }) {
  const supportedComponents = new Set([
    'Pressable',
    'TouchableOpacity',
    'TouchableHighlight',
    'TouchableWithoutFeedback',
    'Button',
  ]);

  function getJSXName(name) {
    if (t.isJSXIdentifier(name)) {
      return name.name;
    }

    return null;
  }

 function extractTextExpressions(children, t) {
    const expressions = [];

    children.forEach(child => {
        if (t.isJSXText(child)) {
            const value = child.value.replace(/\s+/g, ' ').trim();

            if (value) {
                expressions.push(t.stringLiteral(value));
            }
        } else if (t.isJSXExpressionContainer(child)) {
            const expression = child.expression;

            if (!t.isJSXEmptyExpression(expression)) {
                expressions.push(expression);
            }
        } else if (t.isJSXElement(child)) {
            expressions.push(
                ...extractTextExpressions(child.children, t)
            );
        }
    });

    return expressions;
}

  function extractExpressionText(expression) {
    if (t.isStringLiteral(expression) || t.isNumericLiteral(expression)) {
      return String(expression.value);
    }

    if (t.isConditionalExpression(expression)) {
      return (
        extractExpressionText(expression.consequent) ||
        extractExpressionText(expression.alternate)
      );
    }

    return '';
  }

  function getAttribute(openingElement, name) {
    return openingElement.attributes.find(
      attribute =>
        t.isJSXAttribute(attribute) &&
        attribute.name.name === name
    );
  }

  function createSafeTrackerCall(metadata, t) {
  const tracker = t.memberExpression(
    t.identifier('globalThis'),
    t.identifier('__HCL_DISCOVER_TRACK_CLICK__')
  );

  const trackerCall = t.optionalCallExpression(
    tracker,
    [metadata],
    false
  );

  return t.tryStatement(
    t.blockStatement([
      t.expressionStatement(trackerCall),
    ]),
    t.catchClause(
      null,
      t.blockStatement([])
    )
  );
}

  function hasDiscoverClickTracking(node, t) {
    let found = false;

    t.traverseFast(node, (child) => {
      if (
        !t.isCallExpression(child) &&
        !t.isOptionalCallExpression(child)
      ) {
        return;
      }

      const callee = child.callee;

      if (
        (
          t.isMemberExpression(callee) ||
          t.isOptionalMemberExpression(callee)
        ) &&
        t.isIdentifier(callee.object, {
          name: 'globalThis',
        }) &&
        t.isIdentifier(callee.property, {
          name: '__HCL_DISCOVER_TRACK_CLICK__',
        })
      ) {
        found = true;
      }
    });

    return found;
  }

  function instrumentAlertButtons(path, t) {
    const args = path.node.arguments;

    // Alert.alert(title, message, buttons)
    if (args.length < 3 || !t.isArrayExpression(args[2])) {
      return;
    }

    const buttons = args[2];

    buttons.elements.forEach((button) => {
      if (!t.isObjectExpression(button)) {
        return;
      }

      const getProperty = (name) =>
        button.properties.find(
          (prop) =>
            t.isObjectProperty(prop) &&
            !prop.computed &&
            (
              t.isIdentifier(prop.key, { name }) ||
              t.isStringLiteral(prop.key, { value: name })
            )
        );

      const textProperty = getProperty('text');
      const onPressProperty = getProperty('onPress');

      if (!onPressProperty) {
        return;
      }

      const originalCallback = onPressProperty.value;

      // Prevent duplicate Alert instrumentation,
      // including cloned inline handlers.
      if (hasDiscoverClickTracking(originalCallback, t)) {
          return;
      }
      
      // Skip invalid callback values.
      if (
        t.isNullLiteral(originalCallback) ||
        t.isStringLiteral(originalCallback) ||
        t.isNumericLiteral(originalCallback) ||
        t.isBooleanLiteral(originalCallback)
      ) {
        return;
      }

      // Avoid wrapping an already instrumented callback.
      if (
        t.isFunctionExpression(originalCallback) &&
        originalCallback.__hclDiscoverInstrumented
      ) {
        return;
      }

      const buttonText = textProperty
        ? t.cloneNode(textProperty.value, true)
        : t.stringLiteral('');

      const testIDProperty = getProperty('testID');

      const testID = testIDProperty
        ? t.cloneNode(testIDProperty.value, true)
        : t.stringLiteral('');

      const metadata = t.objectExpression([
        t.objectProperty(
          t.identifier('buttonText'),
          buttonText
        ),
        t.objectProperty(
          t.identifier('accessibilityLabel'),
          t.cloneNode(buttonText, true)
        ),
        t.objectProperty(
          t.identifier('accessibilityRole'),
          t.stringLiteral('button')
        ),
        t.objectProperty(
          t.identifier('componentType'),
          t.stringLiteral('AlertButton')
        ),
        t.objectProperty(
          t.identifier('testID'),
          testID
        ),
      ]);

      const argsId = path.scope.generateUidIdentifier('args');

      const trackerCall = t.expressionStatement(
        t.optionalCallExpression(
          t.memberExpression(
            t.identifier('globalThis'),
            t.identifier('__HCL_DISCOVER_TRACK_CLICK__')
          ),
          [metadata],
          false
        )
      );

      let callbackInvocation;

      if (
        t.isFunctionExpression(originalCallback) ||
        t.isArrowFunctionExpression(originalCallback)
      ) {
        callbackInvocation = t.callExpression(
          t.cloneNode(originalCallback, true),
          [
            t.spreadElement(t.cloneNode(argsId))
          ]
        );
      } else {
        // Supports callback identifiers and other expressions.
        callbackInvocation = t.callExpression(
          t.cloneNode(originalCallback, true),
          [
            t.spreadElement(t.cloneNode(argsId))
          ]
        );
      }

      const wrappedCallback = t.arrowFunctionExpression(
        [t.restElement(argsId)],
        t.blockStatement([
          t.tryStatement(
            t.blockStatement([trackerCall]),
            t.catchClause(
              null,
              t.blockStatement([])
            )
          ),
          t.returnStatement(callbackInvocation),
        ])
      );

      onPressProperty.value = wrappedCallback;
    });
  }

  return {
    name: 'hcl-discover-click',

    visitor: {
      JSXOpeningElement(path) {
        const componentName = getJSXName(
          path.node.name
        );

        if (!supportedComponents.has(componentName)) {
          return;
        }

        const elementPath = path.parentPath;

        if (!elementPath.isJSXElement()) {
          return;
        }

        const openingElement = path.node;

        // Avoid modifying components without an onPress.
        const onPressAttribute = getAttribute(
          openingElement,
          'onPress'
        );

        if (
          !onPressAttribute ||
          !t.isJSXExpressionContainer(
            onPressAttribute.value
          )
        ) {
          return;
        }

        const originalCallback =
          onPressAttribute.value.expression;

        if (
          t.isNullLiteral(originalCallback) ||
          t.isBooleanLiteral(originalCallback)
        ) {
          return;
        }

        // Avoid wrapping the same callback more than once.
        if (openingElement.__hclDiscoverInstrumented) {
          return;
        }

        openingElement.__hclDiscoverInstrumented = true;

        const textExpressions = extractTextExpressions(
          elementPath.node.children,
          t
        );

        const buttonTextExpression = t.callExpression(
          t.memberExpression(
            t.arrayExpression(textExpressions),
            t.identifier('join')
          ),
          [t.stringLiteral('')]
        );

        const accessibilityLabel =
          getAttribute(openingElement, 'accessibilityLabel');

        const labelExpression =
          accessibilityLabel &&
          t.isJSXExpressionContainer(accessibilityLabel.value)
            ? accessibilityLabel.value.expression
            : accessibilityLabel &&
                t.isStringLiteral(accessibilityLabel.value)
              ? t.stringLiteral(accessibilityLabel.value.value)
              : t.stringLiteral('');

        const testIDAttribute = getAttribute(openingElement, 'testID');

        const testIDExpression =
          testIDAttribute &&
            t.isJSXExpressionContainer(testIDAttribute.value)
            ? testIDAttribute.value.expression
            : testIDAttribute &&
              t.isStringLiteral(testIDAttribute.value)
              ? t.stringLiteral(testIDAttribute.value.value)
              : t.stringLiteral('');

        const eventParam = path.scope.generateUidIdentifier(
          'event'
        );

        const metadata = t.objectExpression([
          t.objectProperty(
            t.identifier('buttonText'),
            buttonTextExpression
          ),
          t.objectProperty(
            t.identifier('componentType'),
            t.stringLiteral(componentName)
          ),
          t.objectProperty(
            t.identifier('accessibilityLabel'),
            labelExpression
          ),
          t.objectProperty(
            t.identifier('testID'),
            testIDExpression
          ),
        ]);

        const trackerCall = createSafeTrackerCall(metadata, t);

        const callbackCall = t.ifStatement(
          t.binaryExpression(
            '===',
            t.unaryExpression(
              'typeof',
              t.cloneNode(originalCallback)
            ),
            t.stringLiteral('function')
          ),
          t.returnStatement(
            t.callExpression(
              t.cloneNode(originalCallback),
              [t.cloneNode(eventParam)]
            )
          )
        );

        onPressAttribute.value = t.jsxExpressionContainer(
          t.arrowFunctionExpression(
            [eventParam],
            t.blockStatement([
              trackerCall,
              callbackCall,
            ])
          )
        );
      },
        CallExpression(path) {
            const { callee } = path.node;
            const t = require('@babel/types');

            if (
                t.isMemberExpression(callee) &&
                !callee.computed &&
                t.isIdentifier(callee.object, { name: 'Alert' }) &&
                t.isIdentifier(callee.property, { name: 'alert' })
            ) {
                instrumentAlertButtons(path, t);
            }
        },
    },
  };
};