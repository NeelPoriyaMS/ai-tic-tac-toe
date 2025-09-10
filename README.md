# 🎯 Tic Tac Toe Game

A beautiful, interactive tic-tac-toe game built with React and TypeScript. Play against an intelligent AI opponent with score tracking, smooth animations, and a modern user interface.

![Tic Tac Toe Game](https://img.shields.io/badge/Game-Tic%20Tac%20Toe-blue)
![React](https://img.shields.io/badge/React-18.2.0-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0.0-blue)
![Vite](https://img.shields.io/badge/Vite-4.4.0-646cff)

## ✨ Features

- 🤖 **Intelligent AI Opponent** - Strategic AI that provides a challenging game experience
- 📊 **Score Tracking** - Persistent score tracking across browser sessions
- 🎨 **Modern UI** - Beautiful, responsive design with smooth animations
- ♿ **Accessibility** - Full keyboard navigation and screen reader support
- 📱 **Mobile Friendly** - Optimized for all device sizes
- ⚡ **Fast Performance** - Optimized bundle size and loading times
- 🎯 **Visual Feedback** - Hover effects, winning line highlights, and loading states

## 🚀 Quick Start

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tic-tac-toe-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to start playing!

## 🎮 How to Play

1. **Start a Game**: The game board appears with a 3x3 grid
2. **Make Your Move**: Click on any empty cell to place your X
3. **AI Response**: The AI will automatically make its move with an O
4. **Win Conditions**: Get three in a row (horizontally, vertically, or diagonally) to win
5. **Score Tracking**: Your wins, AI wins, and draws are tracked automatically
6. **New Game**: Click "New Game" to start another round
7. **Reset Scores**: Use "Reset Scores" to clear all statistics

### Keyboard Navigation

- **Tab**: Navigate between interactive elements
- **Enter/Space**: Activate buttons and make moves
- **Arrow Keys**: Navigate the game board (when focused)

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests in watch mode
- `npm run test:run` - Run tests once
- `npm run type-check` - Check TypeScript types

### Project Structure

```
src/
├── components/          # React components
│   ├── Board.tsx       # Game board component
│   ├── Cell.tsx        # Individual cell component
│   ├── GameControls.tsx # New game and reset buttons
│   ├── GameHeader.tsx  # Title and score display
│   ├── GameStatus.tsx  # Turn indicator and results
│   └── ErrorBoundary.tsx # Error handling
├── hooks/              # Custom React hooks
│   └── useKeyboardNavigation.ts
├── utils/              # Utility functions
│   ├── gameLogic.ts    # Core game logic
│   ├── aiAlgorithm.ts  # AI move calculation
│   ├── localStorage.ts # Score persistence
│   └── performance.ts  # Performance optimizations
├── styles/             # CSS stylesheets
│   ├── App.css
│   ├── design-system.css
│   ├── animations.css
│   └── visual-feedback.css
└── __tests__/          # Test files
```

### Testing

The project includes comprehensive tests:

- **Unit Tests**: Individual component and utility function tests
- **Integration Tests**: Complete game flow testing
- **Accessibility Tests**: Keyboard navigation and screen reader support
- **Performance Tests**: Bundle size and loading optimization

Run tests with:
```bash
npm run test
```

### Building for Production

1. **Create production build**
   ```bash
   npm run build
   ```

2. **Preview the build**
   ```bash
   npm run preview
   ```

The build is optimized with:
- Code splitting and tree shaking
- Minification and compression
- Bundle size optimization
- Performance optimizations

## 🎯 Game Strategy

### AI Behavior

The AI uses a strategic heuristic approach:

1. **Win**: Takes any available winning move
2. **Block**: Prevents player from winning
3. **Center**: Prefers the center position
4. **Corners**: Takes corner positions when available
5. **Edges**: Uses edge positions as last resort

### Tips for Players

- Control the center early when possible
- Watch for AI blocking patterns
- Use corners to create multiple winning opportunities
- The AI is challenging but beatable with good strategy!

## 🔧 Configuration

### Environment Variables

No environment variables are required for basic functionality.

### Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🐛 Bug Reports

If you find a bug, please create an issue with:
- Description of the bug
- Steps to reproduce
- Expected behavior
- Screenshots (if applicable)

## 📞 Support

For support or questions, please open an issue in the repository.

---

**Enjoy playing Tic Tac Toe! 🎮**