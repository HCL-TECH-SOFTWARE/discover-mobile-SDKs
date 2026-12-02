# TOC

- [Introduction](#introduction)
- [Prerequisites](#prerequisites)
- [Install](#install)
- [Update](#update)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)

## What's New

Bug fixes and performance improvements:
1. Alert button clicks are automatically tracked - inline Alert buttons click tracking support added.
2. Logs are turned off by default - enable it through the app by using debugFlag.
   

## Introduction

### React Native SDK and Developer Tools for HCL Discover

This repository includes the following :

1. HCL Discover React Native SDK code that can be used by NPM Package.
2. React Native Developer tools specific to HCL Discover React Native SDK such as Application Session Replay
3. Example that shows how to use HCL Discover React Native SDK

More details will be added here about installation, integration.

## Prerequisites

1. HCL Discover React Native package assumes the React Native Application uses NavigationContainer, createNativeStackNavigator and NativeStackScreenProps from "@react-navigation/native" to setup navigation between multiple screens of the application.
2. HCL Discover React Native package uses react-native-sha256 to create various hashes needed for sessionization.
3. HCL Discover React Native package uses react-native-device-info to collect various device details.
4. react-native-sha256 and react-native-device-info will be added by following installation steps.

## Install

> 1. If you use yarn, cd to your project folder; copy and paste the following line in terminal window

```sh
yarn add react-native-sha256 react-native-hcl-discover

yarn add react-native-device-info@^10.14.0
```

> 2. Or if you use npm

```sh
npm install react-native-sha256 react-native-hcl-discover

npm install react-native-device-info@^10.14.0
```

> 3. This is for MacOS/iOS only. Not needed for windows dev setup. Since npm auto linking is unreliable, do the following to install pods, just to be sure
> 4. This step may reset a few settings in your Info.plist. For example 'NSAppTransportSecurity' i.e. 'App Transport Security Settings'. Kindly make sure they are being set to the correct values as needed by your application.

```sh
cd ios
rm -rf build
pod install
cd ..
```

> 5. This is for MacOS/iOS only. Not needed for windows dev setup. After running `pod install` above, if you do not see react-native-sha256 pod being installed, you may need to add following line to your Podfile; and after adding the following line re-run above commands in step 3 again.

IMPORTANT : Please note when you `rm -rf build` and then `pod install` For your iOS project Info.plist file is regenerated. That may reset your App Transport Security Settings i.e. NSAppTransportSecurity and you will have to put back your custom settings in there.

```sh
pod 'RNSha256', :path => '../node_modules/react-native-sha256'
```

## Update

> 1. If you use yarn

```sh
yarn upgrade react-native-hcl-discover
```

> 2. Or if you use npm

```sh
npm update react-native-hcl-discover
```

> 3. This is for MacOS/iOS only. Not needed for windows dev setup. Install pods

```sh
cd ios
rm -rf build
pod install
cd ..
```

## Usage

> 1. Copy and paste the following line in your App.tsx / App.js file

```js
/* Import from  react-native-hcl-discover */
import {
  hclDiscoverReactNative,
  HCLDiscoverReactNativeContainer,
} from "react-native-hcl-discover";
```

> As mentioned in prerequisites, for screen change tracking, HCL Discover React Native SDK assumes - your application is already setup with react navigation

```js
    /* Your app is expected to create instance from createNativeStackNavigator needed to create Navigation Stack later */
const Stack = createNativeStackNavigator<RootStackParamList>();
```

> Your app may already be using NativeStackScreenProps to create Screen Props and Screens as in the example below

```js
/* Your app is expected to create Screens with NativeStackScreenProps. For example - */
type Screen1Props = NativeStackScreenProps<RootStackParamList, "Screen1">;
const Screen1: React.FC<Screen1Props> = (props) => {
  const handleGoToNextScreenFromScreen1 = () => {
    props.navigation.push("Screen2");
  };
  return (
    <View>
      <Screen1View
        handleGoToNextScreen={handleGoToNextScreenFromScreen1}
      ></Screen1View>
    </View>
  );
};
```

```js
    /* Start of your app function */
function App() {
```

> 2. Copy and paste the following line in your App function

```js
/* At the beginning of your app function */
/* Create a navigation reference; then pass it on to NavigationContainer as a ref */
	const routeNameRef = useRef<string | null>(null);
  	const navigationRef = useRef<any>(null);
	const getScreenName = (ref: typeof navigationRef) => {
   	 	return ref.current?.getCurrentRoute?.()?.name;
 	 };

/* Rest of your app variables and initializers */
```

> 3. Copy and paste the following code block in your App function. This invokes start method of the SDK. Edit screen settings as needed.

```js
/* Inside your app function */
/* Configure your screens and invoke start method on hclDiscoverReactNative */
useEffect(() => {
  /* Initializer */
  var options = {
    postMessageUrl: "https://posturl",
	flushQueueTimerInterval: 10000,
    regexList: [
      {
        regex: /(?:\d{4}[ -]?){4}/gm,
        replace: "**** **** **** ****",
        name: "visa card",
      },
      { regex: /^\d{3}-?\d{2}-?\d{4}$/, replace: "*** ** ****", name: "ssn" },
      {
        regex:
          /^(?:[Pp][Oo]\s[Bb][Oo][Xx]|[0-9]+)\s(?:[0-9A-Za-z\.'#]|[^\S\r\n])+/,
        replace: "xx xxx xx",
        name: "address line 1",
      },
      {
        regex: /^\s*\S+(?:\s+\S+){2}/,
        replace: "xx xxx",
        name: "address line 1, 2",
      },
      {
        regex: /([a-zA-Z]+(?:\s+[a-zA-Z]+)?)\s+(\d{5}(?:[\-]\d{4})?)/,
        replace: "xxxx xx xxxxx",
        name: "city, state, zip",
      },
      {
        regex: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        replace: "xx@xx.xxx",
        name: "email",
      },
    ],
    screens: {
      Home: {
        pause: false,
		takeScreenShot: true,
		blurScreenShot: 20,
		enableScreenshotForTypes4And11: false,
		buttonTextLabelSource: 1
      },
      Screen1: {
        pause: false,
		takeScreenShot: true,
		blurScreenShot: 20,
		enableScreenshotForTypes4And11: false,
		buttonTextLabelSource: 1
      },
      Screen2: {
        pause: false,
		takeScreenShot: true,
		blurScreenShot: 20,
		enableScreenshotForTypes4And11: false,
		buttonTextLabelSource: 1
      },
      Screen3: {
        pause: false,
		takeScreenShot: true,
		blurScreenShot: 20,
		enableScreenshotForTypes4And11: false,
		buttonTextLabelSource: 1
      },
    },
  };
  hclDiscoverReactNative.start(options).then((value) => {
    console.debug("The hcl discover session id is : ", value);

    /* Invoke First Screen Change event log as first screen was invoked well before HCL Discover React Native SDK booted */
	hclDiscoverReactNative.resetDefaultScreenParams(false,true,20,false,1);
    hclDiscoverReactNative
      .logAppContext(routeNameRef?.current ? routeNameRef?.current : "Home", "")
      .then(
        (resolve) => {},
        (reject) => {}
      );
  });
});
```

> Your App's HTML code should be approximately as follows

```js
    /* HTML for your app function to return should resemble .. */
    /* Wrap  NavigationContainer inside HCLDiscoverReactNativeContainer and setup ref={navigationRef} */
	return (
		<HCLDiscoverReactNativeContainer 
        navigationRef={navigationRef}
        getScreenName={getScreenName}
        >
		<NavigationContainer ref={navigationRef} >
			<Stack.Navigator>
				{your application screens here - refer to "@react-navigation/native" documentation}
				<Stack.Screen name='Screen1' component={Screen1} />
				<Stack.Screen name='Screen2' component={Screen2} options={{ title: 'Screen Two' }}/>
				<Stack.Screen name='Screen3' component={Screen3} />
			</Stack.Navigator>
		</NavigationContainer>
		</HCLDiscoverReactNativeContainer>
	);
```

```js
} /* End of your app function */
```

## React Native HCL Discover SDK – Integration Notes and Configuration Guide

## 1. Application Integration Requirements

Please ensure the following changes are completed in the application before integrating the HCL Discover SDK:

1. **Android – Maven Repository Update:**
   Replace all occurrences of `jcenter()` with `mavenCentral()` in:
   `node_modules/react-native-sha256/android/build.gradle`

2. **Text Input Integration:**
   Replace the standard React Native `TextInput` component with `HCLDiscoverTextInput` wherever text input is used in the application. This enables the SDK to capture user-entered text and generate Type 4 messages.

   ```javascript
   import { HCLDiscoverTextInput as TextInput } from 'react-native-hcl-discover';
   ```

3. **Babel Configuration:**
   Update the application's `babel.config.js` file with the following configuration to enable automatic text input and button click tracking.

   ```javascript
   module.exports = {
     presets: ['module:@react-native/babel-preset'],
     plugins: [
       require.resolve(
         'react-native-hcl-discover/babel-plugin-hcl-discover-text-input'
       ),
       require.resolve(
         'react-native-hcl-discover/babel-plugin-hcl-discover-click'
       ),
     ],
   };
   ```

4. **Device Information Dependency:**
   Ensure that the following dependency is added to the application's `package.json`:

   ```json
   "react-native-device-info": "^10.14.0"
   ```

5. **Debug Logging:**
   SDK debug logs can be enabled or disabled using the `debugFlag` parameter.

   ```javascript
   hclDiscoverReactNative.debugFlag = true;
   ```

   Set it to `false` to disable debug logging.

## 2. Types of Messages Generated by the SDK

The HCL Discover SDK supports the following message types:

### Type 1 – Device Information

Contains device-related information, including details required to identify and understand the device running the application.

### Type 2 – Screen View Information

Contains information about application screen views and navigation.

### Type 4 – User Input and Button Click Events

Captures user-entered text and button click events automatically and sends them as Type 4 messages.

Additionally, applications can manually log user input using the SDK's `logTextChange()` method.

**Method:**
```javascript
logTextChange(textValue, currentRegexValue, targetId);
```

**Example:**
```javascript
logTextChange('Hello', '', 123);
```

**Button Click Tracking Configuration:**

The `buttonTextLabelSource` parameter determines which value is captured as the button label when automatically tracking button click events.

- **Value 1 (Default):** Captures the button's displayed text.
- **Value 2:** Captures the button's `testID` property instead of its displayed text.

### Type 5 – Custom Events

Applications can log custom events as Type 5 messages using the SDK's `logEvent()` method.

**Example:**
```javascript
logEvent('Submit');
```

### Type 6 – Exceptions

Applications can manually capture and log exceptions or errors as Type 6 messages using the SDK's `logException()` method.

**Example:**
```javascript
logException(exceptionData);
```

### Type 11 – Gesture Events

The SDK automatically detects and captures the following user gestures as Type 11 messages:

- Tap
- Double Tap
- Rage Tap
- Long Press
- Swipe
- Pinch

## 3. Privacy and Data Masking

The HCL Discover SDK provides privacy and data protection capabilities through the following mechanisms:

1. **Text Input Masking:** Sensitive information entered by users can be masked using configurable regular expressions (regex) before being transmitted as Type 4 messages.
2. **Screenshot Privacy Controls:** Screenshots can be blurred or disabled for Type 2, Type 4, and Type 11 messages.

### 3.1. Masking User-Entered Text Using Regex

To mask sensitive information entered by users, the application must configure the required regular expressions in the SDK and complete the following integration steps.

**Step 1 – Replace the Standard TextInput Component**

Import `HCLDiscoverTextInput` from the SDK wherever the React Native `TextInput` component is used.

```javascript
import { HCLDiscoverTextInput as TextInput } from 'react-native-hcl-discover';
```

**Step 2 – Configure Babel Plugins**

Ensure that the application's `babel.config.js` contains both SDK plugins:

```javascript
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    require.resolve(
      'react-native-hcl-discover/babel-plugin-hcl-discover-text-input'
    ),
    require.resolve(
      'react-native-hcl-discover/babel-plugin-hcl-discover-click'
    ),
  ],
};
```

**Step 3 – Configure Regex Rules**

Add the `regexList` parameter to the SDK initialization options to define the sensitive information that needs to be masked.

**Example:**

The following configuration masks credit card numbers and email addresses.

```javascript
regexList: [
  {
    regex: /(?:\d{4}[ -]?){4}/gm,
    replace: '**** **** **** ****',
    name: 'visa card',
  },
  {
    regex: /^\w+([\\.-]?\w+)*@\w+([\\.-]?\w+)*(\\.\w{2,3})+$/,
    replace: 'xx@xx.xxx',
    name: 'email',
  },
],
```

**Expected Masking Results:**

| Original User Input | Masked Value Sent to Replay Server |
|---|---|
| johndoe@gmail.com | xx@xx.xxx |
| 1234 4567 2234 5566 | **** **** **** **** |

The SDK applies the configured regex rules before transmitting the captured text as Type 4 messages. This ensures that sensitive information is masked in the recorded data.

### 3.2. Screenshot Blurring and Capture Controls for Types 2, 4, and 11

The SDK provides configurable screenshot privacy controls that allow applications to enable or disable screenshot capture and apply blurring at both global and individual screen levels.

**Global Screenshot Configuration**

The SDK maintains a global configuration object named `_defaultScreen`, which defines the default screenshot behavior across the application.

```javascript
var _defaultScreen = {
  pause: false,
  takeScreenShot: false,
  blurScreenShot: 0,
  enableScreenshotForTypes4And11: false,
  buttonTextLabelSource: 1,
};
```

**Parameter Description:**

| Parameter | Description |
|---|---|
| `pause` | Pauses screen-tracking functionality for the screen. |
| `takeScreenShot` | Enables or disables screenshot capture for Type 2 messages. |
| `blurScreenShot` | Specifies the screenshot blur level. A value of `0` means no blur. |
| `enableScreenshotForTypes4And11` | Controls screenshot capture for Type 4 and Type 11 messages. |
| `buttonTextLabelSource` | Determines whether the button's displayed text or `testID` is captured as the button label. |

**Default Screenshot Behavior:**

By default, both `takeScreenShot` and `enableScreenshotForTypes4And11` are set to `false`. This prevents screenshots from being captured for newly added screens unless explicitly enabled.

The screenshot capture behavior is as follows:

- **Both parameters set to `true`:** Screenshots are captured for Type 2, Type 4, and Type 11 messages.
- **Only `takeScreenShot` set to `true`:** Screenshots are captured only for Type 2 messages.
- **`takeScreenShot` set to `false`:** Screenshot capture is disabled across the application, regardless of the other parameter.

**Updating Global Default Parameters**

Applications can update the global screenshot configuration by calling the SDK's `resetDefaultScreenParams()` method.

**Example:**

```javascript
resetDefaultScreenParams(false, false, 20, false, 1);
```

The parameters are applied in the following order:

1. `pause`
2. `takeScreenShot`
3. `blurScreenShot`
4. `enableScreenshotForTypes4And11`
5. `buttonTextLabelSource`

**Screen-Level Screenshot Configuration**

In addition to global settings, applications can override screenshot behavior for individual screens by defining custom parameters in the `screens` configuration.

**Example:**

```javascript
screens: {
  'Home': {
    pause: false,
    takeScreenShot: true,
    blurScreenShot: 0,
    enableScreenshotForTypes4And11: true,
    buttonTextLabelSource: 1,
  },
},
```

With this configuration, the Home screen captures screenshots for Type 2, Type 4, and Type 11 messages without applying any blur.

Screen-level configuration allows applications to apply different privacy and screenshot settings to different screens while retaining the global defaults for other screens.


## Contributing

Kindly reach out to HCL Discover SDK Team.
[Details here](CONTRIBUTING.md)

## License

Apache License Version 2.0

Kindly read the [License Text](LICENSE)

---
