(() => {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
        return;
    }

    const ctx = canvas.getContext("2d");
    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;
    const GROUND_Y = 620;
    const GRAVITY = 0.62;

    const menuScreen = document.getElementById("menu-screen");
    const dialogueScreen = document.getElementById("dialogue-screen");
    const upgradeScreen = document.getElementById("upgrade-screen");
    const pauseScreen = document.getElementById("pause-screen");
    const shopScreen = document.getElementById("shop-screen");
    const resultScreen = document.getElementById("result-screen");

    const dialogueTitle = document.getElementById("dialogue-title");
    const dialogueText = document.getElementById("dialogue-text");
    const dialogueNextBtn = document.getElementById("dialogue-next-btn");
    const startBtn = document.getElementById("start-btn");
    const openShopBtn = document.getElementById("open-shop-btn");
    const closeShopBtn = document.getElementById("close-shop-btn");
    const pauseShopBtn = document.getElementById("pause-shop-btn");
    const resumeBtn = document.getElementById("resume-btn");
    const exitMenuBtn = document.getElementById("exit-menu-btn");
    const menuBtn = document.getElementById("menu-btn");
    const restartBtn = document.getElementById("restart-btn");
    const resultTitle = document.getElementById("result-title");
    const resultText = document.getElementById("result-text");
    const shopGrid = document.getElementById("shop-grid");
    const weaponShopGrid = document.getElementById("weapon-shop-grid");
    const menuBank = document.getElementById("menu-bank");
    const shopBank = document.getElementById("shop-bank");
    const classButtons = document.querySelectorAll(".btn--class");
    const upgradeButtons = document.querySelectorAll(".upgrade-btn");

    const hud = {
        level: document.getElementById("hud-level"),
        hp: document.getElementById("hud-hp"),
        rpgLevel: document.getElementById("hud-rpg-level"),
        xp: document.getElementById("hud-xp"),
        damage: document.getElementById("hud-damage"),
        crystals: document.getElementById("hud-crystals"),
        bank: document.getElementById("hud-bank"),
    };

    const classPresets = {
        ranger: {
            name: "Рейнджер",
            maxHp: 100,
            speed: 4.7,
            jumpPower: 14.5,
            damage: 15,
            shotCooldown: 14,
            dashBoost: 2.1,
        },
        guardian: {
            name: "Страж",
            maxHp: 145,
            speed: 3.9,
            jumpPower: 13.4,
            damage: 12,
            shotCooldown: 12,
            dashBoost: 1.8,
        },
    };

    const skinCatalog = [
        {
            id: "default",
            name: "Базовый",
            price: 0,
            preview: "linear-gradient(140deg, #85c5ff, #9ed3b7)",
            palette: {
                ranger: { body: "#85c5ff", head: "#f8d9b2", weapon: "#1e2534" },
                guardian: { body: "#9ed3b7", head: "#f8d9b2", weapon: "#1e2534" },
            },
        },
        {
            id: "ember",
            name: "Огненный",
            price: 28,
            preview: "linear-gradient(140deg, #ffcc8a, #ff764b)",
            palette: {
                ranger: { body: "#ffb17a", head: "#ffe2bf", weapon: "#4d1f12" },
                guardian: { body: "#ff9462", head: "#ffe2bf", weapon: "#4d1f12" },
            },
        },
        {
            id: "forest",
            name: "Лесной",
            price: 42,
            preview: "linear-gradient(140deg, #9be87f, #3a7e54)",
            palette: {
                ranger: { body: "#79cf72", head: "#f2d7aa", weapon: "#16332a" },
                guardian: { body: "#5ca56c", head: "#f2d7aa", weapon: "#16332a" },
            },
        },
        {
            id: "void",
            name: "Тень",
            price: 65,
            preview: "linear-gradient(140deg, #6b7dc6, #23263f)",
            palette: {
                ranger: { body: "#7e8ddb", head: "#d8d9f2", weapon: "#0d1121" },
                guardian: { body: "#5968ac", head: "#d8d9f2", weapon: "#0d1121" },
            },
        },
    ];

    const weaponSkinCatalog = [
        {
            id: "steel",
            name: "Сталь",
            price: 0,
            weaponColor: "#1e2534",
            projectileColor: "#ffd07c",
            trailColor: "#ffd07c",
            preview: "linear-gradient(140deg, #5f6672, #1e2534)",
        },
        {
            id: "plasma",
            name: "Плазма",
            price: 35,
            weaponColor: "#2d4fc4",
            projectileColor: "#7fd3ff",
            trailColor: "#9ee3ff",
            preview: "linear-gradient(140deg, #6bc9ff, #2d4fc4)",
        },
        {
            id: "lava",
            name: "Лава",
            price: 52,
            weaponColor: "#6d2913",
            projectileColor: "#ff9e52",
            trailColor: "#ffbf76",
            preview: "linear-gradient(140deg, #ffb26b, #8d2f16)",
        },
        {
            id: "neon",
            name: "Неон",
            price: 70,
            weaponColor: "#6428b5",
            projectileColor: "#bd8bff",
            trailColor: "#d9b8ff",
            preview: "linear-gradient(140deg, #d09fff, #6428b5)",
        },
    ];

    const keys = {};
    const state = {
        mode: "menu",
        previousMode: "menu",
        selectedClass: "ranger",
        level: 1,
        cameraX: 0,
        world: null,
        player: null,
        bullets: [],
        enemyBullets: [],
        particles: [],
        dialogue: {
            queue: [],
            index: 0,
            onComplete: null,
        },
        profile: {
            crystals: 0,
            equippedSkin: "default",
            ownedSkins: ["default"],
            equippedWeaponSkin: "steel",
            ownedWeaponSkins: ["steel"],
        },
        screenShake: 0,
        levelFlash: 0,
        deathRestartTimer: null,
        jumpLock: false,
        lastTime: 0,
    };

    function rand(min, max) {
        return Math.random() * (max - min) + min;
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function rectOverlap(a, b) {
        return (
            a.x < b.x + b.w &&
            a.x + a.w > b.x &&
            a.y < b.y + b.h &&
            a.y + a.h > b.y
        );
    }

    function getSkinById(skinId) {
        return skinCatalog.find((skin) => skin.id === skinId) || skinCatalog[0];
    }

    function getWeaponSkinById(skinId) {
        return weaponSkinCatalog.find((skin) => skin.id === skinId) || weaponSkinCatalog[0];
    }

    function getCurrentPalette() {
        const skin = getSkinById(state.profile.equippedSkin);
        return skin.palette[state.selectedClass];
    }

    function getCurrentWeaponSkin() {
        return getWeaponSkinById(state.profile.equippedWeaponSkin);
    }

    function triggerShake(amount) {
        state.screenShake = Math.max(state.screenShake, amount);
    }

    function resetInput() {
        Object.keys(keys).forEach((key) => {
            keys[key] = false;
        });
        state.jumpLock = false;
    }

    function addProfileCrystals(amount) {
        state.profile.crystals += amount;
        persistProfile();
    }

    function loadProfile() {
        try {
            const raw = localStorage.getItem("iron_valley_profile_v2");
            if (!raw) {
                return;
            }
            const saved = JSON.parse(raw);
            if (typeof saved.crystals === "number") {
                state.profile.crystals = Math.max(0, Math.floor(saved.crystals));
            }
            if (typeof saved.equippedSkin === "string") {
                state.profile.equippedSkin = saved.equippedSkin;
            }
            if (Array.isArray(saved.ownedSkins) && saved.ownedSkins.length > 0) {
                state.profile.ownedSkins = saved.ownedSkins;
            }
            if (typeof saved.equippedWeaponSkin === "string") {
                state.profile.equippedWeaponSkin = saved.equippedWeaponSkin;
            }
            if (Array.isArray(saved.ownedWeaponSkins) && saved.ownedWeaponSkins.length > 0) {
                state.profile.ownedWeaponSkins = saved.ownedWeaponSkins;
            }
            if (!state.profile.ownedSkins.includes("default")) {
                state.profile.ownedSkins.push("default");
            }
            if (!state.profile.ownedSkins.includes(state.profile.equippedSkin)) {
                state.profile.equippedSkin = "default";
            }
            if (!state.profile.ownedWeaponSkins.includes("steel")) {
                state.profile.ownedWeaponSkins.push("steel");
            }
            if (!state.profile.ownedWeaponSkins.includes(state.profile.equippedWeaponSkin)) {
                state.profile.equippedWeaponSkin = "steel";
            }
        } catch (_error) {
            state.profile = {
                crystals: 0,
                equippedSkin: "default",
                ownedSkins: ["default"],
                equippedWeaponSkin: "steel",
                ownedWeaponSkins: ["steel"],
            };
        }
    }

    function persistProfile() {
        try {
            localStorage.setItem(
                "iron_valley_profile_v2",
                JSON.stringify({
                    crystals: state.profile.crystals,
                    equippedSkin: state.profile.equippedSkin,
                    ownedSkins: state.profile.ownedSkins,
                    equippedWeaponSkin: state.profile.equippedWeaponSkin,
                    ownedWeaponSkins: state.profile.ownedWeaponSkins,
                }),
            );
        } catch (_error) {
            // Ignore storage write failures.
        }
    }

    function hideAllOverlays() {
        menuScreen.classList.add("hidden");
        dialogueScreen.classList.add("hidden");
        upgradeScreen.classList.add("hidden");
        pauseScreen.classList.add("hidden");
        shopScreen.classList.add("hidden");
        resultScreen.classList.add("hidden");
    }

    function updateCurrencyLabels() {
        menuBank.textContent = String(state.profile.crystals);
        shopBank.textContent = String(state.profile.crystals);
    }

    function updateHud() {
        const player = state.player;
        if (!player) {
            hud.level.textContent = "0";
            hud.hp.textContent = "0 / 0";
            hud.rpgLevel.textContent = "0";
            hud.xp.textContent = "0 / 0";
            hud.damage.textContent = "0";
            hud.crystals.textContent = "0";
            hud.bank.textContent = String(state.profile.crystals);
            updateCurrencyLabels();
            return;
        }
        hud.level.textContent = String(state.level);
        hud.hp.textContent = `${Math.max(0, Math.ceil(player.hp))} / ${Math.ceil(player.maxHp)}`;
        hud.rpgLevel.textContent = String(player.rpgLevel);
        hud.xp.textContent = `${Math.floor(player.exp)} / ${player.expToNext}`;
        hud.damage.textContent = String(Math.floor(player.damage));
        hud.crystals.textContent = String(player.crystals);
        hud.bank.textContent = String(state.profile.crystals);
        updateCurrencyLabels();
    }

    function renderShop() {
        if (!shopGrid || !weaponShopGrid) {
            return;
        }
        const heroCardHtml = skinCatalog
            .map((skin) => {
                const owned = state.profile.ownedSkins.includes(skin.id);
                const equipped = state.profile.equippedSkin === skin.id;
                const palette = skin.palette[state.selectedClass];
                const buttonText = equipped ? "Экипирован" : owned ? "Экипировать" : `Купить (${skin.price})`;
                const tag = equipped ? `<span class="skin-tag">Активен</span>` : owned ? `<span class="skin-tag">Куплен</span>` : "";
                return `
                    <article class="skin-card">
                        <div class="skin-preview" style="background:${skin.preview};"></div>
                        <p class="skin-title">${skin.name}</p>
                        <p class="skin-price">${skin.price === 0 ? "Бесплатно" : `${skin.price} кристаллов`}</p>
                        <div class="skin-colors">
                            <span class="color-chip"><span class="color-dot" style="background:${palette.body};"></span>Броня</span>
                            <span class="color-chip"><span class="color-dot" style="background:${palette.head};"></span>Лицо</span>
                            <span class="color-chip"><span class="color-dot" style="background:${palette.weapon};"></span>Оружие</span>
                        </div>
                        ${tag}
                        <button class="btn shop-action-btn" data-skin="${skin.id}">${buttonText}</button>
                    </article>
                `;
            })
            .join("");

        const weaponCardHtml = weaponSkinCatalog
            .map((weaponSkin) => {
                const owned = state.profile.ownedWeaponSkins.includes(weaponSkin.id);
                const equipped = state.profile.equippedWeaponSkin === weaponSkin.id;
                const buttonText = equipped ? "Экипирован" : owned ? "Экипировать" : `Купить (${weaponSkin.price})`;
                const tag = equipped ? `<span class="skin-tag">Активен</span>` : owned ? `<span class="skin-tag">Куплен</span>` : "";
                return `
                    <article class="skin-card">
                        <div class="skin-preview" style="background:${weaponSkin.preview};"></div>
                        <p class="skin-title">${weaponSkin.name}</p>
                        <p class="skin-price">${weaponSkin.price === 0 ? "Бесплатно" : `${weaponSkin.price} кристаллов`}</p>
                        <div class="skin-colors">
                            <span class="color-chip"><span class="color-dot" style="background:${weaponSkin.weaponColor};"></span>Корпус</span>
                            <span class="color-chip"><span class="color-dot" style="background:${weaponSkin.projectileColor};"></span>Выстрел</span>
                        </div>
                        ${tag}
                        <button class="btn weapon-shop-action-btn" data-weapon-skin="${weaponSkin.id}">${buttonText}</button>
                    </article>
                `;
            })
            .join("");

        shopGrid.innerHTML = heroCardHtml;
        weaponShopGrid.innerHTML = weaponCardHtml;
        shopGrid.querySelectorAll(".shop-action-btn").forEach((button) => {
            button.addEventListener("click", () => handleShopAction(button.dataset.skin));
        });
        weaponShopGrid.querySelectorAll(".weapon-shop-action-btn").forEach((button) => {
            button.addEventListener("click", () => handleWeaponShopAction(button.dataset.weaponSkin));
        });
    }

    function openShop(fromMode) {
        state.previousMode = fromMode || "menu";
        state.mode = "shop";
        hideAllOverlays();
        renderShop();
        updateCurrencyLabels();
        shopScreen.classList.remove("hidden");
        menuBtn.classList.add("hidden");
    }

    function closeShop() {
        const backTo = state.previousMode || "menu";
        hideAllOverlays();
        if (backTo === "pause") {
            state.mode = "pause";
            pauseScreen.classList.remove("hidden");
            return;
        }
        if (backTo === "playing") {
            state.mode = "playing";
            menuBtn.classList.remove("hidden");
            return;
        }
        state.mode = "menu";
        menuScreen.classList.remove("hidden");
    }

    function handleShopAction(skinId) {
        const skin = getSkinById(skinId);
        const owns = state.profile.ownedSkins.includes(skinId);
        if (!owns) {
            if (state.profile.crystals < skin.price) {
                return;
            }
            state.profile.crystals -= skin.price;
            state.profile.ownedSkins.push(skinId);
        }
        state.profile.equippedSkin = skinId;
        persistProfile();
        renderShop();
        updateCurrencyLabels();
    }

    function handleWeaponShopAction(skinId) {
        const weaponSkin = getWeaponSkinById(skinId);
        const owns = state.profile.ownedWeaponSkins.includes(skinId);
        if (!owns) {
            if (state.profile.crystals < weaponSkin.price) {
                return;
            }
            state.profile.crystals -= weaponSkin.price;
            state.profile.ownedWeaponSkins.push(skinId);
        }
        state.profile.equippedWeaponSkin = skinId;
        persistProfile();
        renderShop();
        updateCurrencyLabels();
    }

    function createPlayer() {
        const preset = classPresets[state.selectedClass];
        state.player = {
            x: 120,
            y: GROUND_Y - 72,
            w: 46,
            h: 72,
            vx: 0,
            vy: 0,
            facing: 1,
            onGround: false,
            speed: preset.speed,
            jumpPower: preset.jumpPower,
            maxHp: preset.maxHp,
            hp: preset.maxHp,
            damage: preset.damage,
            shotCooldown: preset.shotCooldown,
            shotTimer: 0,
            dashBoost: preset.dashBoost,
            dashCooldown: 0,
            invulnerability: 0,
            rpgLevel: 1,
            exp: 0,
            expToNext: 120,
            crystals: 0,
            className: preset.name,
        };
    }

    function createWorld(level) {
        const width = 2800 + level * 280;
        const platforms = [{ x: 0, y: GROUND_Y, w: width, h: HEIGHT - GROUND_Y + 240 }];
        const floatingCount = 8 + Math.floor(level / 2);

        for (let i = 0; i < floatingCount; i += 1) {
            const w = rand(120, 240);
            platforms.push({
                x: rand(220, width - 320),
                y: rand(340, 540),
                w,
                h: rand(14, 24),
            });
        }

        const hazards = [];
        for (let x = 580; x < width - 900; x += rand(420, 680)) {
            hazards.push({
                x,
                y: GROUND_Y - 22,
                w: rand(70, 145),
                h: 22,
            });
        }

        const enemies = [];
        const enemyCount = Math.min(8 + level, 28);
        for (let i = 0; i < enemyCount; i += 1) {
            const ex = rand(500, width - 360);
            enemies.push({
                type: "grunt",
                x: ex,
                y: GROUND_Y - 58,
                w: 42,
                h: 58,
                vx: 0,
                vy: 0,
                onGround: true,
                dir: Math.random() > 0.5 ? 1 : -1,
                speed: rand(1.2, 2.2) + level * 0.03,
                hp: 36 + level * 9,
                maxHp: 36 + level * 9,
                damage: 7 + Math.floor(level * 1.5),
                shootTimer: rand(60, 180),
                patrolMin: ex - rand(120, 200),
                patrolMax: ex + rand(120, 200),
                exp: 30 + level * 7,
                crystals: 1 + (Math.random() > 0.8 ? 1 : 0),
            });
        }

        let boss = null;
        if (level % 10 === 0) {
            boss = {
                type: "boss",
                name: `Колосс Разлома ${Math.floor(level / 10)}`,
                x: width - 760,
                y: GROUND_Y - 132,
                w: 164,
                h: 132,
                vx: 0,
                vy: 0,
                onGround: true,
                dir: -1,
                speed: 2.2 + level * 0.02,
                hp: 460 + level * 90,
                maxHp: 460 + level * 90,
                damage: 16 + level * 2,
                shootTimer: 40,
                jumpTimer: 120,
                enraged: false,
                deadHandled: false,
                exp: 220 + level * 25,
                crystals: 8 + Math.floor(level / 2),
            };
        }

        const npc = {
            x: 220,
            y: GROUND_Y - 74,
            w: 34,
            h: 74,
            name: level % 10 === 0 ? "Капитан Лира" : "Старый мастер",
            text:
                level % 10 === 0
                    ? "Босс рядом. Уклоняйся и бей по ядрам!"
                    : "Очищай долину. Портал откроется после зачистки.",
        };

        const clouds = Array.from({ length: 18 }, () => ({
            x: rand(0, width),
            y: rand(45, 230),
            r: rand(42, 94),
            speed: rand(0.08, 0.24),
        }));

        const hills = Array.from({ length: 16 }, (_, i) => ({
            x: i * rand(280, 460) + rand(-80, 120),
            y: rand(450, 585),
            w: rand(260, 460),
            h: rand(110, 210),
            depth: rand(0.15, 0.48),
        }));

        return {
            level,
            width,
            platforms,
            hazards,
            enemies,
            boss,
            npc,
            clouds,
            hills,
            goal: {
                x: width - 130,
                y: GROUND_Y - 92,
                w: 64,
                h: 92,
            },
            completionLocked: true,
        };
    }

    function buildDialogue(level, isRunStart) {
        const lines = [];
        if (isRunStart) {
            lines.push({
                title: "Пролог",
                text: "Долина Железа захвачена механическими кланами. Ты последняя надежда города Аркен.",
            });
            lines.push({
                title: "Задача",
                text: "Проходи уровни, усиливай героя и побеждай Колоссов каждые 10 этапов.",
            });
        }

        if (level % 10 === 0) {
            lines.push({
                title: `Уровень ${level}`,
                text: "Сейсмический сигнал усилился. Появился босс этого сектора.",
            });
        } else if (level % 5 === 0) {
            lines.push({
                title: `Уровень ${level}`,
                text: "Сложность растет. Враги становятся умнее и агрессивнее.",
            });
        } else if (level > 1) {
            lines.push({
                title: `Уровень ${level}`,
                text: "Новая территория открыта. Прорывайся к порталу дальше.",
            });
        }

        return lines;
    }

    function startDialogue(lines, onComplete) {
        if (!lines.length) {
            if (onComplete) {
                onComplete();
            }
            return;
        }

        state.mode = "dialogue";
        state.dialogue.queue = lines;
        state.dialogue.index = 0;
        state.dialogue.onComplete = onComplete || null;
        hideAllOverlays();
        menuBtn.classList.add("hidden");
        dialogueScreen.classList.remove("hidden");
        showDialogueLine();
    }

    function showDialogueLine() {
        const line = state.dialogue.queue[state.dialogue.index];
        dialogueTitle.textContent = line.title;
        dialogueText.textContent = line.text;
    }

    function nextDialogueLine() {
        if (state.mode !== "dialogue") {
            return;
        }
        state.dialogue.index += 1;
        if (state.dialogue.index < state.dialogue.queue.length) {
            showDialogueLine();
            return;
        }

        hideAllOverlays();
        const callback = state.dialogue.onComplete;
        state.dialogue.onComplete = null;
        if (callback) {
            callback();
        }
    }

    function addParticle(x, y, color) {
        state.particles.push({
            x,
            y,
            vx: rand(-2.2, 2.2),
            vy: rand(-3.8, -0.8),
            ttl: rand(24, 44),
            color,
        });
    }

    function gainXp(exp, crystals) {
        const player = state.player;
        player.exp += exp;
        player.crystals += crystals;
        addProfileCrystals(crystals);

        while (player.exp >= player.expToNext) {
            player.exp -= player.expToNext;
            player.rpgLevel += 1;
            player.expToNext = Math.floor(player.expToNext * 1.28);
            player.maxHp += 8;
            player.hp = Math.min(player.maxHp, player.hp + 26);
            player.damage += 1;
            player.crystals += 1;
        }
    }

    function applyUpgrade(kind) {
        const player = state.player;
        switch (kind) {
            case "hp":
                player.maxHp += 25;
                player.hp += 25;
                break;
            case "damage":
                player.damage += 4;
                break;
            case "firerate":
                player.shotCooldown = Math.max(4, player.shotCooldown - 2);
                break;
            case "speed":
                player.speed += 0.4;
                break;
            case "jump":
                player.jumpPower += 1;
                break;
            case "dash":
                player.dashBoost += 0.28;
                break;
            default:
                break;
        }
    }

    function startLevel(level, isRunStart = false) {
        state.level = level;
        state.world = createWorld(level);
        state.cameraX = 0;
        state.bullets = [];
        state.enemyBullets = [];
        state.particles = [];

        const player = state.player;
        player.x = 120;
        player.y = GROUND_Y - player.h;
        player.vx = 0;
        player.vy = 0;
        player.onGround = false;
        player.shotTimer = 0;
        player.dashCooldown = 0;
        player.invulnerability = 0;

        const levelDialogue = buildDialogue(level, isRunStart);
        startDialogue(levelDialogue, () => {
            state.mode = "playing";
            hideAllOverlays();
            menuBtn.classList.remove("hidden");
        });
        if (!levelDialogue.length) {
            state.mode = "playing";
            menuBtn.classList.remove("hidden");
        }
        updateHud();
    }

    function startRun() {
        if (state.deathRestartTimer) {
            clearTimeout(state.deathRestartTimer);
            state.deathRestartTimer = null;
        }
        resetInput();
        createPlayer();
        hideAllOverlays();
        menuBtn.classList.remove("hidden");
        startLevel(1, true);
    }

    function openUpgradeScreen() {
        state.mode = "upgrade";
        hideAllOverlays();
        menuBtn.classList.add("hidden");
        upgradeScreen.classList.remove("hidden");
    }

    function openPauseMenu() {
        if (state.mode !== "playing") {
            return;
        }
        resetInput();
        state.mode = "pause";
        hideAllOverlays();
        pauseScreen.classList.remove("hidden");
        menuBtn.classList.add("hidden");
    }

    function resumeGame() {
        if (state.mode !== "pause") {
            return;
        }
        resetInput();
        hideAllOverlays();
        state.mode = "playing";
        menuBtn.classList.remove("hidden");
    }

    function returnToMainMenu() {
        if (state.deathRestartTimer) {
            clearTimeout(state.deathRestartTimer);
            state.deathRestartTimer = null;
        }
        resetInput();
        state.mode = "menu";
        state.world = null;
        state.player = null;
        state.bullets = [];
        state.enemyBullets = [];
        state.particles = [];
        hideAllOverlays();
        menuBtn.classList.add("hidden");
        menuScreen.classList.remove("hidden");
        updateHud();
    }

    function finishLevel() {
        const nextLevel = state.level + 1;
        const reward = 3 + Math.floor(state.level / 3);
        const lines = [
            {
                title: `Уровень ${state.level} пройден`,
                text: `Портал стабилизирован. Кристаллов получено: +${reward}.`,
            },
            {
                title: "Передышка",
                text:
                    nextLevel % 10 === 0
                        ? "Дальше зона босса. Возьми улучшение и готовься к тяжелому бою."
                        : "Выбери улучшение и двигайся дальше по долине.",
            },
        ];
        state.player.crystals += reward;
        addProfileCrystals(reward);
        state.levelFlash = 24;
        triggerShake(11);
        startDialogue(lines, openUpgradeScreen);
    }

    function loseGame() {
        state.mode = "gameover";
        hideAllOverlays();
        menuBtn.classList.add("hidden");
        resultScreen.classList.remove("hidden");
        resultTitle.textContent = "Герой пал";
        resultText.textContent = `Ты дошел до уровня ${state.level}. Забег начинается заново...`;
        if (state.deathRestartTimer) {
            clearTimeout(state.deathRestartTimer);
        }
        state.deathRestartTimer = setTimeout(() => {
            state.deathRestartTimer = null;
            hideAllOverlays();
            startRun();
        }, 1300);
    }

    function bossDefeatedMessage() {
        const rank = Math.floor(state.level / 10);
        startDialogue(
            [
                {
                    title: "Босс повержен",
                    text: `Колосс сектора ${rank} уничтожен. Долина отвечает вспышкой энергии.`,
                },
            ],
            () => {
                state.mode = "playing";
                hideAllOverlays();
                menuBtn.classList.remove("hidden");
            },
        );
    }

    function damagePlayer(amount) {
        const player = state.player;
        if (player.invulnerability > 0 || state.mode !== "playing") {
            return;
        }
        player.hp -= amount;
        player.invulnerability = 24;
        triggerShake(8);
        for (let i = 0; i < 8; i += 1) {
            addParticle(player.x + player.w * 0.5, player.y + player.h * 0.45, "#ff7a6f");
        }
        if (player.hp <= 0) {
            loseGame();
        }
    }

    function firePlayerBullet() {
        const player = state.player;
        const weaponSkin = getCurrentWeaponSkin();
        if (player.shotTimer > 0) {
            return;
        }
        player.shotTimer = player.shotCooldown;
        const originX = player.x + (player.facing === 1 ? player.w + 2 : -2);
        state.bullets.push({
            x: originX,
            y: player.y + player.h * 0.38,
            w: 14,
            h: 6,
            vx: player.facing * 13.2,
            damage: player.damage,
            ttl: 72,
            color: weaponSkin.projectileColor,
        });
        for (let i = 0; i < 4; i += 1) {
            addParticle(originX, player.y + player.h * 0.38, weaponSkin.trailColor || weaponSkin.projectileColor);
        }
    }

    function fireEnemyBullet(enemy, speed, color, spread = 0) {
        const player = state.player;
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const distance = Math.hypot(dx, dy) || 1;
        const dirX = dx / distance + rand(-spread, spread);
        const dirY = dy / distance + rand(-spread, spread);
        state.enemyBullets.push({
            x: enemy.x + enemy.w * 0.4,
            y: enemy.y + enemy.h * 0.35,
            w: 10,
            h: 10,
            vx: dirX * speed,
            vy: dirY * speed,
            ttl: 120,
            damage: enemy.damage,
            color,
        });
        addParticle(enemy.x + enemy.w * 0.5, enemy.y + enemy.h * 0.35, color);
    }

    function updateEntityVertical(entity, dt) {
        const prevY = entity.y;
        entity.vy += GRAVITY * dt;
        entity.y += entity.vy * dt;
        entity.onGround = false;

        for (const platform of state.world.platforms) {
            if (entity.x + entity.w <= platform.x || entity.x >= platform.x + platform.w) {
                continue;
            }
            const prevBottom = prevY + entity.h;
            const nowBottom = entity.y + entity.h;
            if (prevBottom <= platform.y && nowBottom >= platform.y) {
                entity.y = platform.y - entity.h;
                entity.vy = 0;
                entity.onGround = true;
                break;
            }

            const prevTop = prevY;
            const nowTop = entity.y;
            if (prevTop >= platform.y + platform.h && nowTop <= platform.y + platform.h) {
                entity.y = platform.y + platform.h;
                entity.vy = 0;
                break;
            }
        }
    }

    function updatePlayer(dt) {
        const world = state.world;
        const player = state.player;

        let move = 0;
        if (keys.KeyA || keys.ArrowLeft) {
            move -= 1;
        }
        if (keys.KeyD || keys.ArrowRight) {
            move += 1;
        }

        player.vx = move * player.speed;
        if (move !== 0) {
            player.facing = move > 0 ? 1 : -1;
        }

        const jumpPressed = keys.Space || keys.KeyW || keys.ArrowUp;
        if (!jumpPressed) {
            state.jumpLock = false;
        } else if (player.onGround && !state.jumpLock) {
            player.vy = -player.jumpPower;
            player.onGround = false;
            state.jumpLock = true;
        }

        if (keys.KeyJ) {
            firePlayerBullet();
        }

        player.shotTimer = Math.max(0, player.shotTimer - dt);
        player.dashCooldown = Math.max(0, player.dashCooldown - dt);
        player.invulnerability = Math.max(0, player.invulnerability - dt);

        player.x += player.vx * dt;
        player.x = clamp(player.x, 0, world.width - player.w);
        updateEntityVertical(player, dt);

        for (const hazard of world.hazards) {
            if (rectOverlap(player, hazard)) {
                damagePlayer(28);
            }
        }

        if (player.y > HEIGHT + 220) {
            damagePlayer(55);
            player.y = GROUND_Y - player.h - 20;
            player.vy = 0;
        }
    }

    function updateEnemies(dt) {
        const world = state.world;
        const player = state.player;

        for (const enemy of world.enemies) {
            enemy.shootTimer -= dt;
            enemy.vx = enemy.dir * enemy.speed;
            enemy.x += enemy.vx * dt;

            if (enemy.x < enemy.patrolMin) {
                enemy.x = enemy.patrolMin;
                enemy.dir = 1;
            } else if (enemy.x > enemy.patrolMax) {
                enemy.x = enemy.patrolMax;
                enemy.dir = -1;
            }

            updateEntityVertical(enemy, dt);

            const nearPlayer = Math.abs(player.x - enemy.x) < 420;
            if (nearPlayer && enemy.shootTimer <= 0 && state.level > 2) {
                fireEnemyBullet(enemy, 4.8 + state.level * 0.06, "#ff9b73", 0.02);
                enemy.shootTimer = rand(70, 140);
            }

            if (rectOverlap(enemy, player)) {
                damagePlayer(enemy.damage * 0.55);
            }
        }

        world.enemies = world.enemies.filter((enemy) => {
            if (enemy.hp > 0) {
                return true;
            }
            gainXp(enemy.exp, enemy.crystals);
            triggerShake(5);
            for (let i = 0; i < 10; i += 1) {
                addParticle(enemy.x + enemy.w * 0.5, enemy.y + enemy.h * 0.4, "#f08a63");
            }
            return false;
        });
    }

    function updateBoss(dt) {
        const world = state.world;
        const boss = world.boss;
        const player = state.player;
        if (!boss) {
            return;
        }
        if (boss.hp <= 0) {
            if (!boss.deadHandled) {
                boss.deadHandled = true;
                gainXp(boss.exp, boss.crystals);
                triggerShake(18);
                for (let i = 0; i < 26; i += 1) {
                    addParticle(boss.x + boss.w * 0.5, boss.y + boss.h * 0.5, "#ff7a44");
                }
                bossDefeatedMessage();
            }
            return;
        }

        boss.enraged = boss.hp < boss.maxHp * 0.42;
        const targetDir = player.x > boss.x ? 1 : -1;
        boss.dir = targetDir;
        boss.vx = targetDir * (boss.enraged ? boss.speed * 1.32 : boss.speed);
        boss.x += boss.vx * dt;
        boss.x = clamp(boss.x, world.width - 920, world.width - 220);

        boss.jumpTimer -= dt;
        if (boss.jumpTimer <= 0 && boss.onGround) {
            boss.vy = boss.enraged ? -16 : -13;
            boss.jumpTimer = boss.enraged ? 72 : 110;
        }

        updateEntityVertical(boss, dt);

        boss.shootTimer -= dt;
        if (boss.shootTimer <= 0) {
            fireEnemyBullet(boss, boss.enraged ? 7.6 : 6.1, "#ff5a5f", boss.enraged ? 0.13 : 0.08);
            fireEnemyBullet(boss, boss.enraged ? 7.2 : 5.9, "#ff764b", 0.1);
            if (boss.enraged) {
                fireEnemyBullet(boss, 7.8, "#ffd085", 0.17);
            }
            boss.shootTimer = boss.enraged ? 34 : 50;
        }

        if (rectOverlap(boss, player)) {
            damagePlayer(boss.damage * 0.6);
        }
    }

    function updatePlayerBullets(dt) {
        const world = state.world;
        const boss = world.boss;
        for (const bullet of state.bullets) {
            bullet.x += bullet.vx * dt;
            bullet.ttl -= dt;

            for (const enemy of world.enemies) {
                if (rectOverlap(bullet, enemy)) {
                    enemy.hp -= bullet.damage;
                    bullet.ttl = -1;
                    triggerShake(2.4);
                    addParticle(bullet.x, bullet.y, "#ffd79d");
                    break;
                }
            }

            if (bullet.ttl > 0 && boss && boss.hp > 0 && rectOverlap(bullet, boss)) {
                boss.hp -= bullet.damage;
                bullet.ttl = -1;
                triggerShake(3.2);
                addParticle(bullet.x, bullet.y, "#ffd79d");
            }

            for (const platform of world.platforms) {
                if (rectOverlap(bullet, platform)) {
                    bullet.ttl = -1;
                    break;
                }
            }
        }

        state.bullets = state.bullets.filter((bullet) => bullet.ttl > 0 && bullet.x > -20 && bullet.x < world.width + 20);
    }

    function updateEnemyBullets(dt) {
        const world = state.world;
        const player = state.player;
        for (const bullet of state.enemyBullets) {
            bullet.x += bullet.vx * dt;
            bullet.y += bullet.vy * dt;
            bullet.ttl -= dt;

            if (rectOverlap(bullet, player)) {
                damagePlayer(bullet.damage * 1.15);
                bullet.ttl = -1;
                addParticle(bullet.x, bullet.y, "#ff8f74");
            }

            for (const platform of world.platforms) {
                if (rectOverlap(bullet, platform)) {
                    bullet.ttl = -1;
                    break;
                }
            }
        }

        state.enemyBullets = state.enemyBullets.filter((bullet) => bullet.ttl > 0);
    }

    function updateParticles(dt) {
        for (const particle of state.particles) {
            particle.x += particle.vx * dt;
            particle.y += particle.vy * dt;
            particle.vy += 0.25 * dt;
            particle.ttl -= dt;
        }
        state.particles = state.particles.filter((p) => p.ttl > 0);
    }

    function updateWorldState() {
        const world = state.world;
        const player = state.player;
        const zoneClear = world.enemies.length === 0 && (!world.boss || world.boss.hp <= 0);
        world.completionLocked = !zoneClear;

        if (!world.completionLocked && rectOverlap(player, world.goal)) {
            finishLevel();
        }

        state.cameraX = clamp(player.x - WIDTH * 0.38, 0, world.width - WIDTH);
    }

    function update(dt) {
        if (!state.player || !state.world) {
            updateHud();
            return;
        }

        if (state.mode === "playing") {
            updatePlayer(dt);
            updateEnemies(dt);
            updateBoss(dt);
            updatePlayerBullets(dt);
            updateEnemyBullets(dt);
            updateWorldState();
        }

        state.screenShake = Math.max(0, state.screenShake - dt * 0.9);
        state.levelFlash = Math.max(0, state.levelFlash - dt);
        updateParticles(dt);
        updateHud();
    }

    function drawBackground() {
        const levelPulse = (state.level % 10) / 10;
        const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
        sky.addColorStop(0, `hsl(${205 - levelPulse * 25}, 55%, 20%)`);
        sky.addColorStop(0.55, `hsl(${205 - levelPulse * 18}, 52%, 30%)`);
        sky.addColorStop(1, "hsl(199, 42%, 13%)");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.fillStyle = "rgba(255, 220, 156, 0.13)";
        for (const hill of state.world.hills) {
            const screenX = hill.x - state.cameraX * hill.depth;
            ctx.beginPath();
            ctx.ellipse(screenX, hill.y, hill.w, hill.h, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        for (const cloud of state.world.clouds) {
            const x = (cloud.x - state.cameraX * cloud.speed) % (state.world.width + 220);
            const drawX = x < -140 ? x + state.world.width + 220 : x;
            const y = cloud.y;
            ctx.fillStyle = "rgba(230, 239, 255, 0.3)";
            ctx.beginPath();
            ctx.arc(drawX, y, cloud.r * 0.55, 0, Math.PI * 2);
            ctx.arc(drawX + cloud.r * 0.4, y - 14, cloud.r * 0.42, 0, Math.PI * 2);
            ctx.arc(drawX + cloud.r * 0.83, y + 4, cloud.r * 0.48, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function drawWorld() {
        const world = state.world;
        const offset = state.cameraX;

        for (const platform of world.platforms) {
            const x = platform.x - offset;
            if (x + platform.w < -20 || x > WIDTH + 20) {
                continue;
            }
            if (platform.y >= GROUND_Y) {
                const gradient = ctx.createLinearGradient(0, platform.y, 0, HEIGHT);
                gradient.addColorStop(0, "#30434f");
                gradient.addColorStop(1, "#182228");
                ctx.fillStyle = gradient;
            } else {
                ctx.fillStyle = "#5a6d7f";
            }
            ctx.fillRect(x, platform.y, platform.w, platform.h);
        }

        for (const hazard of world.hazards) {
            const x = hazard.x - offset;
            if (x + hazard.w < 0 || x > WIDTH) {
                continue;
            }
            ctx.fillStyle = "#e26a5d";
            const spikes = Math.max(3, Math.floor(hazard.w / 16));
            const step = hazard.w / spikes;
            for (let i = 0; i < spikes; i += 1) {
                const sx = x + i * step;
                ctx.beginPath();
                ctx.moveTo(sx, hazard.y + hazard.h);
                ctx.lineTo(sx + step * 0.5, hazard.y);
                ctx.lineTo(sx + step, hazard.y + hazard.h);
                ctx.fill();
            }
        }

        const goal = world.goal;
        ctx.fillStyle = world.completionLocked ? "#4d5668" : "#86d69e";
        ctx.fillRect(goal.x - offset, goal.y, goal.w, goal.h);
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.fillRect(goal.x - offset + 8, goal.y + 12, 5, goal.h - 20);
        ctx.fillStyle = world.completionLocked ? "#bcc7dd" : "#fff4ce";
        ctx.font = "bold 15px Trebuchet MS";
        ctx.fillText(world.completionLocked ? "LOCK" : "GO", goal.x - offset + 18, goal.y + 26);
    }

    function drawNpc() {
        const npc = state.world.npc;
        const x = npc.x - state.cameraX;
        ctx.fillStyle = "#d8b98a";
        ctx.fillRect(x, npc.y + 14, npc.w, npc.h - 14);
        ctx.fillStyle = "#7e4c2f";
        ctx.fillRect(x + 5, npc.y, npc.w - 10, 18);
        ctx.fillStyle = "rgba(255, 248, 225, 0.88)";
        ctx.font = "13px Trebuchet MS";
        ctx.fillText(npc.name, x - 18, npc.y - 12);

        if (Math.abs(state.player.x - npc.x) < 170) {
            ctx.fillStyle = "rgba(10, 18, 35, 0.85)";
            ctx.fillRect(18, HEIGHT - 104, 560, 72);
            ctx.fillStyle = "#f4f7ff";
            ctx.font = "16px Trebuchet MS";
            ctx.fillText(`${npc.name}: ${npc.text}`, 30, HEIGHT - 60);
        }
    }

    function drawEnemies() {
        const world = state.world;
        for (const enemy of world.enemies) {
            const x = enemy.x - state.cameraX;
            ctx.fillStyle = "#a94f4f";
            ctx.fillRect(x, enemy.y + 16, enemy.w, enemy.h - 16);
            ctx.fillStyle = "#753030";
            ctx.fillRect(x + 7, enemy.y, enemy.w - 14, 20);
            ctx.fillStyle = "#ffdbc7";
            ctx.fillRect(x + (enemy.dir > 0 ? 28 : 8), enemy.y + 10, 5, 5);

            const hpPct = clamp(enemy.hp / enemy.maxHp, 0, 1);
            ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
            ctx.fillRect(x, enemy.y - 12, enemy.w, 6);
            ctx.fillStyle = "#f07f6e";
            ctx.fillRect(x, enemy.y - 12, enemy.w * hpPct, 6);
        }

        const boss = world.boss;
        if (boss && boss.hp > 0) {
            const x = boss.x - state.cameraX;
            ctx.fillStyle = boss.enraged ? "#ff6d4f" : "#bc6844";
            ctx.fillRect(x, boss.y + 22, boss.w, boss.h - 22);
            ctx.fillStyle = "#4a2420";
            ctx.fillRect(x + 18, boss.y, boss.w - 36, 30);
            ctx.fillStyle = "#ffe4ba";
            ctx.fillRect(x + (boss.dir > 0 ? boss.w - 36 : 20), boss.y + 9, 11, 11);

            const hpPct = clamp(boss.hp / boss.maxHp, 0, 1);
            ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
            ctx.fillRect(250, 22, WIDTH - 500, 18);
            ctx.fillStyle = boss.enraged ? "#ff5d55" : "#ffb26b";
            ctx.fillRect(250, 22, (WIDTH - 500) * hpPct, 18);
            ctx.strokeStyle = "#ffdba3";
            ctx.strokeRect(250, 22, WIDTH - 500, 18);
            ctx.fillStyle = "#fff3de";
            ctx.font = "bold 16px Trebuchet MS";
            ctx.fillText(`${boss.name}: ${Math.max(0, Math.floor(boss.hp))} HP`, 260, 17);
        }
    }

    function drawBullets() {
        for (const bullet of state.bullets) {
            const x = bullet.x - state.cameraX;
            ctx.fillStyle = bullet.color;
            ctx.fillRect(x, bullet.y, bullet.w, bullet.h);
        }

        for (const bullet of state.enemyBullets) {
            const x = bullet.x - state.cameraX;
            ctx.fillStyle = bullet.color;
            ctx.beginPath();
            ctx.arc(x, bullet.y, bullet.w * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function drawPlayer() {
        const player = state.player;
        const x = player.x - state.cameraX;
        const palette = getCurrentPalette();
        const weaponSkin = getCurrentWeaponSkin();
        const flash = player.invulnerability > 0 && Math.floor(player.invulnerability) % 2 === 0;
        if (flash) {
            ctx.globalAlpha = 0.45;
        }

        ctx.fillStyle = palette.body;
        ctx.fillRect(x, player.y + 18, player.w, player.h - 18);
        ctx.fillStyle = palette.head;
        ctx.fillRect(x + 8, player.y, player.w - 16, 22);
        ctx.fillStyle = weaponSkin.weaponColor || palette.weapon;
        ctx.fillRect(x + (player.facing > 0 ? player.w - 6 : -8), player.y + 33, 12, 6);
        ctx.globalAlpha = 1;
    }

    function drawParticles() {
        for (const p of state.particles) {
            const alpha = clamp(p.ttl / 44, 0.1, 1);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - state.cameraX, p.y, 4, 4);
            ctx.restore();
        }
    }

    function drawUiHint() {
        ctx.fillStyle = "rgba(7, 13, 26, 0.72)";
        ctx.fillRect(14, 14, 372, 50);
        ctx.fillStyle = "#edf4ff";
        ctx.font = "14px Trebuchet MS";
        const bossText = state.world.boss && state.world.boss.hp > 0 ? " | БОСС" : "";
        ctx.fillText(`${state.player.className} | Уровень ${state.level}${bossText}`, 24, 34);
        ctx.fillText("A/D: бег  Space: прыжок  J: огонь  Shift: рывок", 24, 54);
    }

    function drawPostFx() {
        if (!state.player) {
            return;
        }
        if (state.levelFlash > 0) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.45, state.levelFlash / 28);
            ctx.fillStyle = "#fff6d8";
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            ctx.restore();
        }

        const hpRatio = state.player.hp / state.player.maxHp;
        if (hpRatio < 0.35) {
            ctx.save();
            ctx.globalAlpha = (0.35 - hpRatio) * 0.5;
            const gradient = ctx.createRadialGradient(
                WIDTH / 2,
                HEIGHT / 2,
                120,
                WIDTH / 2,
                HEIGHT / 2,
                680,
            );
            gradient.addColorStop(0, "rgba(0,0,0,0)");
            gradient.addColorStop(1, "rgba(170, 30, 30, 0.95)");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            ctx.restore();
        }
    }

    function draw() {
        if (!state.player || !state.world) {
            ctx.clearRect(0, 0, WIDTH, HEIGHT);
            ctx.fillStyle = "#0c1930";
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            return;
        }

        ctx.save();
        if (state.screenShake > 0) {
            const shakeX = rand(-state.screenShake, state.screenShake);
            const shakeY = rand(-state.screenShake, state.screenShake);
            ctx.translate(shakeX, shakeY);
        }
        drawBackground();
        drawWorld();
        drawNpc();
        drawEnemies();
        drawBullets();
        drawPlayer();
        drawParticles();
        drawUiHint();
        ctx.restore();
        drawPostFx();
    }

    function gameLoop(timestamp) {
        const dt = clamp((timestamp - state.lastTime) / 16.67, 0.6, 2.2);
        state.lastTime = timestamp;
        update(dt);
        draw();
        requestAnimationFrame(gameLoop);
    }

    function onKeyDown(event) {
        const blocked = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"];
        if (blocked.includes(event.code)) {
            event.preventDefault();
        }
        keys[event.code] = true;

        if (event.code === "Escape") {
            if (state.mode === "playing") {
                openPauseMenu();
                return;
            }
            if (state.mode === "pause") {
                resumeGame();
                return;
            }
            if (state.mode === "shop") {
                closeShop();
                return;
            }
        }

        if (state.mode === "dialogue" && (event.code === "Enter" || event.code === "Space")) {
            nextDialogueLine();
            return;
        }

        if (state.mode === "menu" && event.code === "Enter") {
            startRun();
            return;
        }

        if (state.mode === "gameover" && event.code === "Enter") {
            startRun();
            return;
        }

        if (state.mode !== "playing") {
            return;
        }

        if ((event.code === "ShiftLeft" || event.code === "ShiftRight") && state.player.dashCooldown <= 0) {
            const moveDir = (keys.KeyD || keys.ArrowRight ? 1 : 0) + (keys.KeyA || keys.ArrowLeft ? -1 : 0);
            const dir = moveDir !== 0 ? moveDir : state.player.facing;
            state.player.vx = dir * state.player.speed * state.player.dashBoost;
            state.player.dashCooldown = 75;
            triggerShake(4.5);
            for (let i = 0; i < 8; i += 1) {
                addParticle(state.player.x + state.player.w * 0.5, state.player.y + state.player.h * 0.5, "#9cd2ff");
            }
        }
    }

    function onKeyUp(event) {
        keys[event.code] = false;
    }

    function bindEvents() {
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("keyup", onKeyUp);

        dialogueNextBtn.addEventListener("click", nextDialogueLine);
        startBtn.addEventListener("click", startRun);
        openShopBtn.addEventListener("click", () => openShop("menu"));
        closeShopBtn.addEventListener("click", closeShop);
        pauseShopBtn.addEventListener("click", () => openShop("pause"));
        resumeBtn.addEventListener("click", resumeGame);
        exitMenuBtn.addEventListener("click", returnToMainMenu);
        menuBtn.addEventListener("click", openPauseMenu);
        restartBtn.addEventListener("click", () => {
            hideAllOverlays();
            startRun();
        });

        classButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                classButtons.forEach((node) => node.classList.remove("active"));
                btn.classList.add("active");
                state.selectedClass = btn.dataset.class;
            });
        });

        upgradeButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                if (state.mode !== "upgrade") {
                    return;
                }
                applyUpgrade(btn.dataset.upgrade);
                hideAllOverlays();
                startLevel(state.level + 1, false);
            });
        });
    }

    loadProfile();
    updateCurrencyLabels();
    hideAllOverlays();
    menuBtn.classList.add("hidden");
    menuScreen.classList.remove("hidden");
    renderShop();
    updateHud();
    bindEvents();
    requestAnimationFrame((ts) => {
        state.lastTime = ts;
        requestAnimationFrame(gameLoop);
    });
})();

