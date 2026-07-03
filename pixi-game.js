(() => {
  const GAME_WIDTH = 480;
  const GAME_HEIGHT = 640;

  const app = new PIXI.Application({
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    background: 0x0d0f1a,
    antialias: true,
  });

  document.getElementById("pixi-container").appendChild(app.view);
  const worldContainer = new PIXI.Container();
  const enemyContainer = new PIXI.Container();
  const bulletContainer = new PIXI.Container();
  const hudContainer = new PIXI.Container();

  app.stage.addChild(worldContainer);
  worldContainer.addChild(enemyContainer);
  worldContainer.addChild(bulletContainer);
  app.stage.addChild(hudContainer);

  function createPlayerGraphic() {
    const g = new PIXI.Graphics();
    g.beginFill(0x00e5c7);
    g.drawPolygon([0, -18, 14, 16, -14, 16]);
    g.endFill();
    return g;
  }

  const player = {
    view: createPlayerGraphic(),
    width: 28,
    height: 36,
    speed: 5,
  };
  player.view.x = GAME_WIDTH / 2;
  player.view.y = GAME_HEIGHT - 60;
  worldContainer.addChild(player.view);

  const keys = {};
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "Space") e.preventDefault();
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  const BULLET_POOL_SIZE = 30;
  const bulletPool = [];

  function createBulletGraphic() {
    const g = new PIXI.Graphics();
    g.beginFill(0xffe066);
    g.drawRect(-3, -10, 6, 20);
    g.endFill();
    return g;
  }

  for (let i = 0; i < BULLET_POOL_SIZE; i++) {
    const view = createBulletGraphic();
    view.visible = false;
    bulletContainer.addChild(view);
    bulletPool.push({
      view,
      active: false,
      width: 6,
      height: 20,
      speed: 9,
    });
  }

  function spawnBullet(x, y) {
    const bullet = bulletPool.find((b) => !b.active);
    if (!bullet) return;  
    bullet.active = true;
    bullet.view.visible = true;
    bullet.view.x = x;
    bullet.view.y = y;
  }

  function deactivateBullet(bullet) {
    bullet.active = false;
    bullet.view.visible = false;
  }

  const enemies = [];
  const ENEMY_RADIUS = 16;
  let enemySpawnTimer = 0;
  let enemySpawnInterval = 70; 

  function createEnemyGraphic() {
    const g = new PIXI.Graphics();
    g.beginFill(0xff5b7f);
    g.drawPolygon([0, 16, 14, -14, -14, -14]);
    g.endFill();
    return g;
  }

  function spawnEnemy() {
    const view = createEnemyGraphic();
    view.x = Math.random() * (GAME_WIDTH - 40) + 20;
    view.y = -20;
    enemyContainer.addChild(view);
    enemies.push({
      view,
      width: 28,
      height: 28,
      speed: 1.5 + Math.random() * 1.5,
    });
  }

  const hudStyle = new PIXI.TextStyle({
    fill: "#eef0fb",
    fontFamily: "Segoe UI, Roboto, sans-serif",
    fontSize: 20,
    fontWeight: "600",
  });

  const scoreText = new PIXI.Text("Score: 0", hudStyle);
  scoreText.x = 12;
  scoreText.y = 10;
  hudContainer.addChild(scoreText);

  const livesText = new PIXI.Text("Lives: 3", hudStyle);
  livesText.x = GAME_WIDTH - 120;
  livesText.y = 10;
  hudContainer.addChild(livesText);

  const gameOverStyle = new PIXI.TextStyle({
    fill: "#ffe066",
    fontFamily: "Segoe UI, Roboto, sans-serif",
    fontSize: 36,
    fontWeight: "700",
    align: "center",
  });
  const gameOverText = new PIXI.Text("GAME OVER\nPress R to Restart", gameOverStyle);
  gameOverText.anchor.set(0.5);
  gameOverText.x = GAME_WIDTH / 2;
  gameOverText.y = GAME_HEIGHT / 2;
  gameOverText.visible = false;
  hudContainer.addChild(gameOverText);

  let score = 0;
  let lives = 3;
  let gameOver = false;
  let shootCooldown = 0;

  function aabbHit(a, ax, ay, b, bx, by) {
    return (
      ax - a.width / 2 < bx + b.width / 2 &&
      ax + a.width / 2 > bx - b.width / 2 &&
      ay - a.height / 2 < by + b.height / 2 &&
      ay + a.height / 2 > by - b.height / 2
    );
  }

  function resetGame() {
    score = 0;
    lives = 3;
    gameOver = false;
    scoreText.text = "Score: 0";
    livesText.text = "Lives: 3";
    gameOverText.visible = false;

    enemies.forEach((e) => enemyContainer.removeChild(e.view));
    enemies.length = 0;

    bulletPool.forEach(deactivateBullet);

    player.view.x = GAME_WIDTH / 2;
    player.view.y = GAME_HEIGHT - 60;
  }

  app.ticker.add((delta) => {
    if (gameOver) {
      if (keys["KeyR"]) resetGame();
      return;
    }
    if (keys["ArrowLeft"]) player.view.x -= player.speed * delta;
    if (keys["ArrowRight"]) player.view.x += player.speed * delta;
    if (keys["ArrowUp"]) player.view.y -= player.speed * delta;
    if (keys["ArrowDown"]) player.view.y += player.speed * delta;

    player.view.x = Math.max(16, Math.min(GAME_WIDTH - 16, player.view.x));
    player.view.y = Math.max(16, Math.min(GAME_HEIGHT - 16, player.view.y));

    if (shootCooldown > 0) shootCooldown -= delta;
    if (keys["Space"] && shootCooldown <= 0) {
      spawnBullet(player.view.x, player.view.y - 18);
      shootCooldown = 12;
    }

    bulletPool.forEach((b) => {
      if (!b.active) return;
      b.view.y -= b.speed * delta;
      if (b.view.y < -20) deactivateBullet(b);
    });

    enemySpawnTimer += delta;
    if (enemySpawnTimer >= enemySpawnInterval) {
      enemySpawnTimer = 0;
      spawnEnemy();
      if (enemySpawnInterval > 30) enemySpawnInterval -= 0.5;
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i];
      enemy.view.y += enemy.speed * delta;

      if (
        aabbHit(
          enemy,
          enemy.view.x,
          enemy.view.y,
          player,
          player.view.x,
          player.view.y
        )
      ) {
        enemyContainer.removeChild(enemy.view);
        enemies.splice(i, 1);
        lives -= 1;
        livesText.text = "Lives: " + lives;
        if (lives <= 0) {
          gameOver = true;
          gameOverText.visible = true;
        }
        continue;
      }

      if (enemy.view.y > GAME_HEIGHT + 30) {
        enemyContainer.removeChild(enemy.view);
        enemies.splice(i, 1);
      }
    }

    bulletPool.forEach((bullet) => {
      if (!bullet.active) return;
      for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        if (
          aabbHit(
            bullet,
            bullet.view.x,
            bullet.view.y,
            enemy,
            enemy.view.x,
            enemy.view.y
          )
        ) {
          deactivateBullet(bullet);
          enemyContainer.removeChild(enemy.view);
          enemies.splice(i, 1);
          score += 10;
          scoreText.text = "Score: " + score;
          break;
        }
      }
    });
  });
})();
