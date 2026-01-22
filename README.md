# 👜 Girl Scape Game – Phaser 3 Game

**Girl Scape** is a 2D arcade-style action game developed with **Phaser 3** and **JavaScript**.

You control a girl who must defend herself from incoming obstacles by attacking them with her bag before they collide with her.

This game must be served through a local server due to browser security restrictions.

### Using Live Server (VS Code)
- Open the project folder
- Right click `index.html`
- Select **Open with Live Server**

### Using Python
python -m http.server

then open: 
http://localhost:8000
---

## 🛠 Built With

JavaScript (ES6)

Phaser 3

HTML5 / CSS

Arcade Physics Engine

---

## 🎮 Gameplay Overview

- Side-scrolling arcade gameplay
- Incoming obstacles move from right to left at increasing speed
- The player can walk, attack, pause the game, and manage timing strategically
- Victory is achieved by reaching the target score before time or lives run out

---

## 🕹 Controls

| Key | Action |
|----|-------|
| ⬅ / ➡ | Move left / right |
| SPACE | Attack with the bag |
| ENTER | Start game / Restart |
| P | Pause / Resume |

---

## 🧠 Game Mechanics

- **Score System**  
  - Each destroyed obstacle awards points  
  - Victory condition: reach **4000 points**

- **Lives System**  
  - Player starts with **6 lives**
  - Colliding without attacking reduces lives
  - Game over when lives reach zero

- **Time Limit**  
  - Countdown timer (configurable)
  - If time reaches zero before victory → Game Over

- **Attack Detection**  
  - Collision logic checks if the player is attacking at impact time
  - Successful attacks reward points
  - Failed defense causes damage

- **Pause System**
  - Fully pauses physics, timer, and music
  - Music resumes from the same position

---

## 🔊 Audio Features

- Background music with loop control
- Sound effects for:
  - Attacking
  - Taking damage
  - Gaining points
  - Game start, victory, and game over
- Audio is correctly paused and resumed with game state

---

## 🧩 Technical Features

- Responsive game scaling using aspect ratio calculations
- Arcade Physics system
- Sprite animations (idle, walk, reverse walk, attack)
- Dynamic HUD with:
  - Rounded background containers
  - Auto-resizing text
  - Score, lives, and timer indicators
- Object pooling for better performance
- Clean game state handling (start, pause, victory, game over)

---

## 📸 Screenshots


![Main Screen](screenshots/gameplay-1.png)
![Game Screen](screenshots/gameplay-2.png)
![Pause Screen](screenshots/gameplay-3.png)
![Gameover Screen](screenshots/gameplay-4.png)
![Victory Screen](screenshots/gameplay-5.png)


## 👤 Author
Pedro Navarro

### 📄 License

This project is licensed under the MIT License.

⚠️ Important:
All asset file names use lowercase letters.  
This avoids issues on case-sensitive systems like GitHub Pages.


## ▶ Play Online
 
https://pedronav17.github.io/phaser-girl-scape/


NOTES:

This is my first public repository, and I decided to share it so it can serve as a guide for people who want to get started in game development using Phaser.

If you want to make changes, please make sure that the images keep the same pixel dimensions as the original ones, and that the sprites are preferably the same size. This is important for correct collisions and visual consistency.

In this game, the colliding objects are vehicles (a tractor and a car). Although the object was originally a bear in the code, I decided to replace it with a tractor for aesthetic reasons.

I hope this project is useful to you, and I encourage you to keep learning and experimenting with game development!