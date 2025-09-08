# Browser AI Extension

An AI-powered browser assistant that helps you control your browser through natural language commands.

## Features

- Control your browser with natural language commands
- Voice input support for hands-free operation
- Voice wake word activation
- Continuous conversation mode
- Extensible architecture for website-specific behaviors
- Support for multiple AI providers (OpenAI, Anthropic, Google)

## Installation

1. Clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run build` to build the extension
4. Load the extension in your browser:
   - Chrome: Go to `chrome://extensions`, enable "Developer mode", and click "Load unpacked"
   - Firefox: Go to `about:debugging`, click "This Firefox", and click "Load Temporary Add-on"

## Development

- Run `npm run dev` to start webpack in watch mode
- Make changes to the source files in the `src` directory
- The build will automatically update the `dist` directory

## Architecture

The extension is built with the following components:

1. **Command Parser**: Interprets natural language commands from the user
2. **Action Executor**: Executes the parsed commands using browser APIs
3. **Website Adapter Framework**: Provides a generic framework for website-specific behaviors
4. **Browser API Interface**: Abstracts browser APIs for cross-browser compatibility

## Voice Features

- **Voice Input**: Speak commands instead of typing them
- **Voice Wake Word**: Activate the extension by saying a predefined phrase
- **Text-to-Speech**: Optional voice output for AI responses

## Configuration

The extension can be configured through the settings panel:

- Choose your preferred AI provider (OpenAI, Anthropic, Google)
- Enter your API key for the selected provider
- Enable/disable continuous conversation mode
- Enable/disable voice wake word
- Customize the wake word phrase

## Commands

Example commands you can use:

- "Open YouTube and search for cats"
- "Play the video"
- "Turn up the volume"
- "Click the submit button"
- "Go back to the previous page"

## Privacy

- All processing is done locally when possible
- API keys are stored securely in browser storage
- No data is collected without your consent
- Voice wake word detection runs locally on your device

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.