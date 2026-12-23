"use strict";


class GameView {
    constructor() {
        this.initComponents();
        this.audioManager = new AudioManager();
        this.audioManager.play("background");

        this.gameInProcess = true;
    }

    initComponents() {
        this.userName = document.getElementById("username").value;
        this.hostName = document.getElementById("hostname").value;

        this.$chatMessageContainer = document.getElementById("chat-messages");
        this.$chatMessageToSend = document.getElementById("chat-message-input");

        this.$audioControl = document.getElementById("audio-control");
        this.$audioControl.addEventListener("click", this.switchAudio.bind(this));

        this.$helpControl = document.getElementById("help-control");
        this.$helpControl.addEventListener("click", this.showHelp.bind(this));
        this.$helpOverlay = document.getElementById("rules-overlay");
        this.showingHelp = false;

        if (this.userName === this.hostName) {
            this.$exitControl = document.getElementById("exit-control");
            this.$exitControl.addEventListener("click", this.endGame.bind(this));
        }

        this.$chatMessageToSend.addEventListener("keydown", e => {
            const key = e.which || e.keyCode;
            // Detect Enter pressed
            if (key === 13) this.sendMessage();
        });

        this.$diceDrop = document.getElementById("dice-drop");
        this.$diceTotal = document.getElementById("dice-total");

        this.$usersContainer = document.getElementById("users-container");

        this.$modalCard = document.getElementById("modal-card");
        this.$modalCardContent = document.querySelector("#modal-card .card-content-container");
        this.$modalAvatar = document.getElementById("modal-user-avatar");
        this.$modalMessage = document.getElementById("modal-message-container");
        this.$modalButtons = document.getElementById("modal-buttons-container");
        this.$modalTitle = document.getElementById("modal-title");
        this.$modalSubTitle = document.getElementById("modal-subtitle");

        this.showModal(null, "Welcome to Monopoly", "", "Loading game resources...", []);
        this.initBoard();
    }

    initBoard() {
        this.gameController = new GameController({
            // The DOM element in which the drawing will happen.
            containerEl: document.getElementById("game-container"),

            // The base URL from where the BoardController will load its data.
            assetsUrl: "/static/3d_assets",

            onBoardPainted: this.initWebSocket.bind(this)
        });

        window.addEventListener("resize", () => {
            this.gameController.resizeBoard();
        }, false);
    }

    initWebSocket() {
        this.socket = new WebSocket(`ws://${window.location.host}/game/${this.hostName}`);

        this.socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            this.handleStatusChange(message);
        };
    }

    /* The player themself, or the host (who may play for everybody), can act for playerIndex. */
    canAct(playerIndex) {
        return playerIndex === this.myPlayerIndex || this.userName === this.hostName;
    }

    /*
    * Drop two 3D dice onto the board; they bounce, tumble and settle on the faces
    * of the rolled number, the total is shown, then everything fades out.
    * */
    dropDice(steps) {
        this.audioManager.play("dice");
        const valid = steps >= 2 && steps <= 12;
        const lo = Math.max(1, steps - 6), hi = Math.min(6, steps - 1);
        const first = valid ? lo + Math.floor(Math.random() * (hi - lo + 1)) : Math.min(Math.max(steps, 1), 6);
        const values = valid ? [first, steps - first] : [first];

        // rotation that brings face v towards the viewer
        const faceRot = {1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180]};
        const pips = {
            1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9]
        };

        this.$diceDrop.getAnimations().forEach(a => a.cancel());
        this.$diceDrop.innerHTML = "";
        const animations = values.map((value, i) => {
            const die = document.createElement("div");
            die.className = "drop-die";
            let faces = "";
            for (let f = 1; f <= 6; f++) {
                faces += `<div class="face f${f}">` + pips[f].map(
                    p => `<div class="pip" style="grid-area:${Math.ceil(p / 3)}/${(p - 1) % 3 + 1}"></div>`).join("") + "</div>";
            }
            die.innerHTML = `<div class="shadow"></div><div class="cube">${faces}</div>`;
            this.$diceDrop.appendChild(die);

            const cube = die.querySelector(".cube");
            const shadow = die.querySelector(".shadow");
            const spread = values.length > 1 ? (i === 0 ? -1 : 1) : 0;
            const x = spread * (70 + Math.random() * 20) + (Math.random() * 30 - 15);
            const y = -20 + Math.random() * 25;
            const startX = x + spread * 60;
            const [rx, ry] = faceRot[value];
            const spinX = 360 * (2 + Math.floor(Math.random() * 2)) * (Math.random() < 0.5 ? 1 : -1);
            const spinY = 360 * (2 + Math.floor(Math.random() * 2)) * (Math.random() < 0.5 ? 1 : -1);
            const spinZ = Math.random() * 120 - 60;

            // h = height above the board; the die bounces with decreasing height
            const pos = (px, h) => `translate3d(${px}px, ${y}px, 0) translateY(${-h}px)`;
            const rot = k => `rotateX(${rx + spinX * k}deg) rotateY(${ry + spinY * k}deg) rotateZ(${spinZ * k}deg)`;
            const frames = [
                {t: 0, h: window.innerHeight * 0.7, x: startX, k: 1, s: 0.5},
                {t: 0.42, h: 0, x: x + spread * 10, k: 0.45, s: 1},
                {t: 0.58, h: 120, x: x + spread * 5, k: 0.3, s: 0.6},
                {t: 0.72, h: 0, x: x, k: 0.1, s: 1},
                {t: 0.84, h: 36, x: x, k: 0.03, s: 0.85},
                {t: 0.93, h: 0, x: x, k: 0, s: 1},
                {t: 1, h: 0, x: x, k: 0, s: 1},
            ];
            const opts = {duration: 1700, fill: "forwards"};
            cube.animate(frames.map(f => ({offset: f.t, transform: rot(f.k)})), opts);
            shadow.animate(frames.map(f => ({
                offset: f.t, opacity: 1 - Math.min(f.h / 500, 0.8), transform: `scale(${f.s}, ${f.s * 0.5})`
            })), opts);
            // gravity: ease out while rising, ease in while falling
            return die.animate(frames.map((f, n) => ({
                offset: f.t, transform: pos(f.x, f.h),
                easing: (n > 0 && frames[n - 1].h < f.h) ? "ease-out" : "ease-in"
            })), opts).finished;
        });

        return Promise.all(animations)
            .then(() => {
                // show the total once the dice have landed
                this.$diceTotal.innerHTML = values.length > 1
                    ? `${values[0]} + ${values[1]} = <span class="total">${steps}</span>`
                    : `<span class="total">${steps}</span>`;
                this.$diceTotal.classList.add("show");
                return new Promise(resolve => setTimeout(resolve, 1400));
            })
            .then(() => {
                this.$diceTotal.classList.remove("show");
                return this.$diceDrop.animate([{opacity: 1}, {opacity: 0}], {duration: 400, fill: "forwards"}).finished;
            })
            .then(() => {
                this.$diceDrop.getAnimations().forEach(a => a.cancel());
                this.$diceDrop.innerHTML = "";
            });
    }

    onDiceRolled() {
        const notifyServer = () => {
            this.socket.send(JSON.stringify({
                action: "roll"
            }));
        };
        notifyServer();
    }

    handleStatusChange(message) {
        const messageHandlers = {
            "init": this.handleInit,
            "add_err": this.handleAddErr,
            "roll_res": this.handleRollRes,
            "buy_land": this.handleBuyLand,
            "construct": this.handleConstruct,
            "cancel_decision": this.handleCancel,
            "game_end": this.handleGameEnd,
            "chat": this.handleChat,
        };

        if (!this.gameInProcess) return;

        const handler = messageHandlers[message.action];
        if (handler) handler.bind(this)(message);
    }

    /*
    * Init game status, called after ws.connect
    * players: @see initPlayers
    * amount: @see changeCashAmount
    * */
    initGame(players, amount, posChange) {
        // Init players
        this.initPlayers(players, posChange);

        // Init cash amount
        this.changeCashAmount(amount);
    }

    /*
    * Display players on the top
    * players: [{
    *   fullName: string, // user full name
    *   userName: string, // username
    *   avatar: string // user avatar url
    * }]
    * */
    initPlayers(players, initPos) {
        this.players = players;
        this.currentPlayer = null;

        for (let i = 0; i < players.length; i++) {
            if (this.userName === players[i].userName) this.myPlayerIndex = i;
            const avatarTemplate = players[i].avatar ? `<img class="user-avatar" src="${players[i].avatar}">`
                : `<div class="user-group-name">${players[i].fullName.charAt(0)}</div>`;

            this.$usersContainer.innerHTML += `
                <div id="user-group-${i}" class="user-group" style="background: ${GameView.PLAYERS_COLORS[i]}">
                    <a href="/monopoly/profile/${players[i].userName}" target="_blank">
                        ${avatarTemplate}
                    </a>
                    <span class="user-cash">
                        <div class="monopoly-cash">M</div>
                        <div class="user-cash-num">1500</div>
                    </span>
                    <img class="user-role" src="/static/images/player_${i}.png">
                </div>`;
        }

        this.gameLoadingPromise = this.gameController.addPlayer(players.length, initPos);
    }

    /*
    * Change the cash balance
    * amounts: [int]
    * */
    changeCashAmount(amounts) {
        for (let i in amounts) {
            const $cashAmount = document.querySelector(`#user-group-${i} .user-cash-num`);
            $cashAmount.innerText = (amounts[i] >= 0) ? amounts[i] : 0;
        }
    }

    /*
    * Change player
    * nextPlayer: int,
    * onDiceRolled: function
    * */
    changePlayer(nextPlayer, onDiceRolled) {
        // update user indicator
        if (this.currentPlayer !== null) {
            let $currentUserGroup = document.getElementById(`user-group-${this.currentPlayer}`);
            $currentUserGroup.classList.remove("active");
        }

        let $nextUserGroup = document.getElementById(`user-group-${nextPlayer}`);
        $nextUserGroup.classList.add("active");

        this.currentPlayer = nextPlayer;
        const isMyTurn = this.currentPlayer === this.myPlayerIndex;
        const playerName = this.players[nextPlayer].userName;
        const title = isMyTurn ? "Your Turn!" : "";

        // The host can roll for the other players too, so a game can be played alone or on one screen.
        const button = !this.canAct(nextPlayer) ? [] :
            [{
                text: isMyTurn ? "Roll" : `Roll for ${playerName}`,
                callback: () => {
                    const $button = document.querySelector("#modal-buttons-container button");
                    $button.disabled = true;
                    $button.innerText = "Rolling...";
                    onDiceRolled();
                }
            }];
        const hint = (isMyTurn || this.canAct(nextPlayer)) ? "" : `<div class="dice-hint">Waiting for ${playerName} to roll...</div>`;
        this.showModal(nextPlayer, title, "", hint, button);
    }

    /*
    * Display a pop-up modal
    * message: a snippet of text or HTML
    * playerIndex: int,
    * buttons: [{
    *   text: string, // "button text"
    *   callback: function
    * }],
    * displayTime: int // seconds to display
    * */
    showModal(playerIndex, title, subTitle, message, buttons, displayTime) {
        return new Promise(resolve => {
            if (playerIndex === null) {
                this.$modalAvatar.src = GameView.DEFAULT_AVATAR;
            } else {
                this.$modalAvatar.src = `/static/images/player_${playerIndex}.png`;
                this.$modalAvatar.style.background = GameView.PLAYERS_COLORS[playerIndex];
            }

            if (playerIndex === this.myPlayerIndex) {
                this.$modalAvatar.classList.add("active");
            } else {
                this.$modalAvatar.classList.remove("active");
            }

            this.$modalMessage.innerHTML = message;
            this.$modalButtons.innerHTML = "";

            this.$modalTitle.innerText = title;
            this.$modalSubTitle.innerText = subTitle;

            for (let i in buttons) {
                let button = document.createElement("button");
                button.classList.add("large-button");
                button.id = `modal-button-${i}`;
                button.innerText = buttons[i].text;

                button.addEventListener("click", () => {
                    buttons[i].callback();
                    resolve();
                });

                button.addEventListener("mouseover", () => {
                    this.audioManager.play("hover");
                });

                this.$modalButtons.appendChild(button);
            }

            this.$modalCard.classList.remove("hidden");
            this.$modalCard.classList.remove("modal-hidden");

            // hide modal after a period of time if displayTime is set
            if (displayTime !== undefined && displayTime > 0) {
                setTimeout(async () => {
                    await this.hideModal(true);
                    resolve();
                }, displayTime * 1000);
            } else {
                resolve();
            }
        });
    }

    /*
    * Hide the modal
    * */
    hideModal(delayAfter) {
        return new Promise((resolve => {
            this.$modalCard.classList.add("modal-hidden");
            if (delayAfter === true) {
                setTimeout(() => {
                    resolve();
                }, 500);
            } else {
                resolve();
            }
        }))
    }

    async handleInit(message) {
        let players = message.players;
        let changeCash = message.changeCash;
        let nextPlayer = message.nextPlayer;
        let posChange = message.posChange;
        let eventMsg = message.decision;
        let title = message.title;
        let landname = message.landname;
        let owners = message.owners;
        let houses = message.houses;
        this.initGame(players, changeCash, posChange);

        await this.gameLoadingPromise;
        await this.hideModal(true);

        for (let i = 0; i < owners.length; i++) {
            if (owners[i] !== null) {
                this.gameController.addProperty(PropertyManager.PROPERTY_OWNER_MARK, i, owners[i]);
            }
        }

        for (let i = 0; i < houses.length; i++) {
            if (houses[i] === 4) {
                this.gameController.addProperty(PropertyManager.PROPERTY_HOTEL, i);
            }
            else {
                for (let building_num = 0; building_num < houses[i]; building_num++) {
                    this.gameController.addProperty(PropertyManager.PROPERTY_HOUSE, i);
                }
            }
        }

        if (message.waitDecision === "false") {
            this.changePlayer(nextPlayer, this.onDiceRolled.bind(this));
        } else {
            const buttons = this.canAct(nextPlayer) ? [{
                text: "Buy",
                callback: this.confirmDecision.bind(this)
            }, {
                text: "No",
                callback: this.cancelDecision.bind(this)
            }] : [];
            eventMsg = this.players[nextPlayer].userName + " " + eventMsg;
            this.showModal(nextPlayer, title, landname, eventMsg, buttons);
        }
    }


    async handleAddErr() {
        await this.showModal(null, "Permission Denied", "Game Not Found", "Navigating back... Create your own game with your friends!", [], 5);
        window.location = `http://${window.location.host}/monopoly/join`;
    }


    async handleRollRes(message) {
        let currPlayer = message.curr_player;
        let nextPlayer = message.next_player;
        let steps = message.steps;
        let newPos = message.new_pos;
        let eventMsg = message.result;
        let title = message.title;
        let landname = message.landname;
        let rollResMsg = this.players[currPlayer].userName + " gets a roll result " + steps.toString();

        // the dice themselves show the result; no "<name> got N" text
        await this.showModal(currPlayer, "", "", "", []);
        await this.dropDice(steps);
        await this.hideModal(true);

        await this.gameController.movePlayer(currPlayer, newPos);

        this.audioManager.play("move");

        if (message.bypass_start === "true") {
            let eventMsg = this.players[currPlayer].userName + " has passed the start point, reward 200.";
            if (message.is_cash_change !== "true") {
                let cash = message.curr_cash;
                this.changeCashAmount(cash);
            }
            await this.showModal(currPlayer, "Get Reward", "Start point", eventMsg, [], 2);
        }

        if (message.is_option === "true") {
            const buttons = this.canAct(currPlayer) ? [{
                text: "Buy",
                callback: this.confirmDecision.bind(this)
            }, {
                text: "No",
                callback: this.cancelDecision.bind(this)
            }] : [];

            this.showModal(currPlayer, title, landname, this.players[currPlayer].userName + eventMsg, buttons);
        } else {
            if (message.is_cash_change === "true") {
                await this.showModal(currPlayer, title, landname, this.players[currPlayer].userName + eventMsg, [], 3);
                let cash = message.curr_cash;
                this.changeCashAmount(cash);
                this.audioManager.play("cash");
                this.changePlayer(nextPlayer, this.onDiceRolled.bind(this));
            } else if (message.new_event === "true") {
                await this.showModal(currPlayer, title, landname, this.players[currPlayer].userName + eventMsg, [], 3);
                this.changePlayer(nextPlayer, this.onDiceRolled.bind(this));
            } else {
                this.changePlayer(nextPlayer, this.onDiceRolled.bind(this));
            }
        }

    }

    handleBuyLand(message) {
        const {curr_player, curr_cash, tile_id} = message;
        this.changeCashAmount(curr_cash);
        this.gameController.addProperty(PropertyManager.PROPERTY_OWNER_MARK, tile_id, curr_player);
        let next_player = message.next_player;
        this.changePlayer(next_player, this.onDiceRolled.bind(this));
    }

    handleConstruct(message) {
        let curr_cash = message.curr_cash;
        let tile_id = message.tile_id;
        this.changeCashAmount(curr_cash);
        if (message.build_type === "house") {
            this.gameController.addProperty(PropertyManager.PROPERTY_HOUSE, tile_id);
        } else {
            this.gameController.addProperty(PropertyManager.PROPERTY_HOTEL, tile_id);
        }
        this.changePlayer(message.next_player, this.onDiceRolled.bind(this));

        this.audioManager.play("build");
    }

    handleCancel(message) {
        let next_player = message.next_player;
        this.changePlayer(next_player, this.onDiceRolled.bind(this));
    }

    async handleGameEnd(message) {
        this.gameInProcess = false;

        let result = [];
        // let loser = message.loser;
        let all_asset = message.all_asset;
        for (let k = 0; k < all_asset.length; k++) {
            let big_asset = -1e20;
            let big_index = 0;
            for (let i = 0; i < all_asset.length; i++) {
                if (all_asset[i] === null) {
                    continue;
                }
                if (big_asset < all_asset[i]) {
                    big_asset = all_asset[i];
                    big_index = i;
                }
            }
            result.push({
                playerIndex: big_index,
                score: big_asset,
            });
            all_asset.splice(big_index, 1, null);
        }
        this.showScoreboard(result);
    }

    handleChat(message) {
        let sender = message.sender;
        let content = message.content;
        this.addChatMessage(sender, content);
    }

    async confirmDecision() {
        this.socket.send(JSON.stringify({
            action: "confirm_decision",
            hostname: this.hostName,
        }));

        this.audioManager.play("cash");
        await this.hideModal(true);
    }

    async cancelDecision() {
        this.socket.send(JSON.stringify({
            action: "cancel_decision",
            hostname: this.hostName,
        }));
        await this.hideModal(true);
    }

    /*
    * Add a chat message
    * playerIndex: int
    * message: string
    * */
    addChatMessage(playerIndex, message) {
        let messageElement = document.createElement("div");
        messageElement.classList.add("chat-message");
        messageElement.innerHTML = `
            <img class="chat-message-avatar" src="/static/images/player_${playerIndex}.png">
            <span class="chat-message-content">${message}</span>`;
        this.$chatMessageContainer.appendChild(messageElement);
    }

    sendMessage() {
        const message = this.$chatMessageToSend.value;
        this.socket.send(JSON.stringify({
            action: "chat",
            from: this.myPlayerIndex,
            content: message,
        }));
        this.$chatMessageToSend.value = "";
    }

    /*
    * ScoreList should be sorted
    * [{
    *   playerIndex: int,
    *   score: int
    * }]
    * */
    showScoreboard(scoreList) {
        let scoreboardTemplate = `<div id="scoreboard">`;
        for (let index in scoreList) {
            let rank = parseInt(index) + 1;
            scoreboardTemplate += `
                <div class="scoreboard-row">
                    <span class="scoreboard-ranking">${rank}</span>
                    <img class="chat-message-avatar" src="${this.players[scoreList[index].playerIndex].avatar}">
                    <span class="scoreboard-username">${this.players[scoreList[index].playerIndex].fullName}</span>
                    <div class="monopoly-cash">M</div>
                    <span class="scoreboard-score">${scoreList[index].score}</span>
                </div>`;
        }
        scoreboardTemplate += "</div>";
        this.$modalCardContent.classList.add("scoreboard-bg");
        this.showModal(null, "Scoreboard", "Good Game!", scoreboardTemplate, [{
            text: "Start a New Game",
            callback: () => {
                window.location = `http://${window.location.host}/monopoly/join`;
            }
        }]);
    }

    switchAudio() {
        if (this.audioManager.playing) {
            this.$audioControl.classList.add("control-off");
        } else {
            this.$audioControl.classList.remove("control-off");
        }
        this.audioManager.mute();
    }

    showHelp() {
        this.showingHelp = !this.showingHelp;

        if (this.showingHelp) {
            this.$helpControl.classList.remove("control-off");
            this.$helpOverlay.classList.remove("hidden");
        } else {
            this.$helpControl.classList.add("control-off");
            this.$helpOverlay.classList.add("hidden");
        }
    }

    endGame() {
        this.socket.send(JSON.stringify({
            action: "end_game",
        }));
    }

    // async handleGameEnd() {
    //     await this.showModal(null, "Game Terminated by Host", "", "Navigating back...", [], 5);
    //     window.location = `http://${window.location.host}/monopoly/join`;
    // }
}

window.onload = () => {
    new GameView();
};

GameView.DEFAULT_AVATAR = "/static/images/favicon.png";

GameView.PLAYERS_COLORS = ["#FFD54F", "#90CAF9", "#E0E0E0", "#B39DDB"];