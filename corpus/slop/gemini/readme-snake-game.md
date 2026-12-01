# Terminal Snake

A classic Snake game built in Python using the standard `curses` library—no external dependencies required.

## Features

- Smooth keyboard controls (Arrow keys or `WASD`)
- Progressive speed scaling as your score increases
- Persistent local high-score tracking (`~/.snake_highscore`)
- Pause/resume support (`P`) and instant restart (`R`)

## Requirements

- Python 3.8 or higher
- macOS, Linux, or Windows (with `windows-curses` installed)

## Running the Game

```bash
git clone https://github.com/example/terminal-snake.git
cd terminal-snake
python3 snake.py
```

If you are on Windows:

```bash
pip install windows-curses
python snake.py
```

## Controls

| Key | Action |
| --- | --- |
| `↑` `↓` `←` `→` or `W` `A` `S` `D` | Move the snake |
| `P` | Pause / Resume |
| `R` | Restart after game over |
| `Q` | Quit |

## Project Structure

```text
terminal-snake/
├── snake.py          # Main game loop and curses rendering
├── highscores.py     # High-score persistence helper
└── tests/
    └── test_snake.py # Unit tests for collision and food spawning
```

## License

MIT
