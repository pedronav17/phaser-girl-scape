// ===========================================================================
// =========================== JUEGO FINAL   
// ===========================================================================

//===========================BLOQUE PARA HACER LA CONFIGURACION RESPONSIVA =========================
const MAX_WIDTH = 1800;
const BASE_HEIGHT = 700;
const ASPECT_RATIO = BASE_HEIGHT / MAX_WIDTH;

const GAME_WIDTH = Math.min(window.innerWidth * 0.95, MAX_WIDTH);
const GAME_HEIGHT = GAME_WIDTH * ASPECT_RATIO;

//=========================== CONFIGURACION CSS PARA USAR EN LOS TEXTOS========================

const cssarcade = {
    fontSize: '4.5em',
    fontFamily: 'Arial',
    color: '#ffffff',
    padding: { x: 20, y: 10 },
    stroke: '#000',
    strokeThickness: 6
};

let jugador, fondo, suelo, osos, marcador, marcadorVidas;
let controles, tecla_espacio;
let gameOver = false;
let pausado = false;
let controlesActivos = false;


//========================= REFERENCIAS A LOS CONTAINERS QUE CONTIENEN TEXTO + FONDO=========
let marcoPuntos = null;
let marcoVidas = null;
let marcoTiempo = null; //======= CONTENEDOR DEL TEMPORIZADOR

const PUNTOS_VICTORIA = 4000;     //===== PUNTOS MAXIMOS PARA TERMINAR LA PARTIDA
const VIDAS_INICIALES = 6;        //===== VIDAS AL INICIAR LA PARTIDA

/* ========================================================================
==========================================CREACION DEL JUEGO
========================================================================== */

var juego = new Phaser.Game({
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    type: Phaser.AUTO,
    parent: "mainContainer",
    audio: { noAudio: false }, 
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 600 },
            debug: false
        }
    },
    scene: {
        preload: precarga,
        create: crear,
        update: actualizar
    }
});

/* =======================================================================
========================================== FUNCION PRECARGA
   ======================================================================= */

function precarga() {
    // =========================== FONDOS ===========================
    this.load.image("cielo", "images/background/sky.jpg");
    this.load.image("suelo", "images/background/suelo.jpg");
    this.load.image("portrait", "images/background/portada.jpg");

    // =========================== OBJETOS QUE CHOCAN ===============
    this.load.image("oso", "images/icons/oso.png");
    this.load.image("coche", "images/icons/coche.png");

    // =========================== SPRITES DE LA CHICA ===============
    this.load.spritesheet("andar",   "images/sprite_sheets/Girl_1/Walk.png",   { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet("quieto",  "images/sprite_sheets/Girl_1/Idle.png",   { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet("atacar",  "images/sprite_sheets/Girl_1/Attack.png", { frameWidth: 128, frameHeight: 128 });

    //=========================== SONIDOS ==============================
    this.load.audio('damage', 'sounds/damage.mp3');
    this.load.audio('punto',  'sounds/point.mp3');
    this.load.audio('ataque', 'sounds/attack.mp3');
    this.load.audio('gstart', 'sounds/gamestart.mp3');
    this.load.audio('gover', 'sounds/gameover.mp3');
    this.load.audio('winner', 'sounds/winner.mp3');
}

/* ===========================================================
==============================FUNCION CREAR
   =========================================================== */

function crear() {
    this.puntos = 0;
    this.vidas = VIDAS_INICIALES;

    gameOver = false;
    pausado = false;

    //=========================== CREACION DE LA PORTADA ============================================
    crearPortada.call(this);

    /* =========================== CREAR AUDIO CON REFERENCIAS A LOS SONIDOS========================
    == CREAMOS OBJETOS DE SONIDO Y LOS GUARDAMOS EN this.sfx
    == AJUSTAMOS EL VOLUMEN EN EL CAMPO 'volume' (0.0 a 1.0) */
    this.sfx = {
        //=========== MUSICA DE INICIO QUE DEBE REPETIRSE EN LOOP ==================================
        gstart:  this.musicaJuego = this.sound.add("gstart", { loop: true, volume: 0.5 }), // <--  AJUSTE DE VOLUMEN
        //               //GUARDA LA MUSICA PARA LUEGO REANUDARLA SINO SE REINICIA LUEGO DEL PAUSE          

        //========================EFECTOS CORTOS DE DAÑO, COGER PUNTOS, ATACAR =====================
        damage: this.sound.add('damage', { loop: false, volume: 0.8 }),  // <-- AJUSTE DE VOLUMEN
        punto:  this.sound.add('punto',  { loop: false, volume: 0.8 }),  // <-- AJUSTE DE VOLUMEN
        ataque: this.sound.add('ataque', { loop: false, volume: 0.7 }),  // <-- AJUSTE DE VOLUMEN

        //==================== SONIDOS DE FINALIZAR LA PARTIDA — GAME OVER O GANADOR ===============
        gover:  this.sound.add('gover',  { loop: false, volume: 0.9 }),  // <-- AJUSTE DE VOLUMEN
        winner: this.sound.add('winner', { loop: false, volume: 0.9 })   // <-- AJUSTE DE VOLUMEN
    };
    // -----------------------------------------------------------

    //=========================== CREACION DE FONDO =================================================
    fondo = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, "cielo");
    suelo = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT - 30, GAME_WIDTH, 80, "suelo");

    //=========================== CREACION DE SUELO FISICO ==========================================
    sueloFisico = this.physics.add.staticGroup();
    sueloFisico.create(GAME_WIDTH / 2, GAME_HEIGHT - 30, null)
        .setSize(GAME_WIDTH + 100, 80)
        .setVisible(false)
        .refreshBody();

    //================================ CREACION DE LA JUGADORA =======================================
    jugador = this.physics.add.sprite(200, GAME_HEIGHT - 211, 'quieto');
    jugador.setScale(2.2);
    jugador.setCollideWorldBounds(true);
    jugador.setBounce(0.1);
    jugador.body.setSize(25, 130);
    jugador.body.setOffset(40, 30);

    this.physics.add.collider(jugador, sueloFisico);


    //===================================== CREACION DE ANIMACIONES =================================
    this.anims.create({ key: 'idle', frames: this.anims.generateFrameNumbers('quieto', { start: 1, end: 1 }), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'walk', frames: this.anims.generateFrameNumbers('andar', { start: 0, end: 10 }), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'attack', frames: this.anims.generateFrameNumbers('atacar', { start: 2, end: 5 }), frameRate: 18, repeat: 0 });
    this.anims.create({ key: 'walk2', frames: this.anims.generateFrameNumbers('andar', { start: 10, end: 0 }), frameRate: 12, repeat: -1 });

    //=========================== CREACION DE CONTROLES==============================================
    controles = this.input.keyboard.createCursorKeys();
    tecla_espacio = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    //======= CREACION DE LOS MARCADORES (USANDO LA FUNCION QUE DIBUJA FONDO REDONDEADO)============
    marcoPuntos = crearTextoConFondo(this, 20, 20, 'Puntos: 0', cssarcade, 20, 0x640000, 0.7);
    marcador = marcoPuntos.txt;
    marcoPuntos.container.setScrollFactor(0);

    marcoVidas = crearTextoConFondo(this, MAX_WIDTH/2 + 170, 20, 'Vidas: ' + this.vidas, cssarcade, 20, 0x640000, 0.7);
    marcadorVidas = marcoVidas.txt;
    marcoVidas.container.setScrollFactor(0);

    /* ===================================================================================
    ==================================== CONTADOR DE TIEMPO DE INICIO (CONFIGURABLE)
    ====================================================================================== */

    const TIEMPO_INICIAL_SEGUNDOS = 60; // AQUI SE MODIFICA EL TIEMPO DE INICIO DEL JUEGO

    //===== GUARDAMOS EN LA ESCENA EL TIEMPO RESTANTE (ACCESIBLE COMO this.tiempoRestante)========
    this.tiempoRestante = TIEMPO_INICIAL_SEGUNDOS;

    /*======== CREAMOS EL MARCADOR DE TIEMPO USANDO EL MISMO FONDO REDONDEADO.
    == PARA CENTRARLO CALCULAMOS SU POSICION X DESPUES DE CONOCER SU ANCHO.
    == LO CREAMOS INICIALMENTE EN (0,0) Y LUEGO REPOSICIONAMOS LA CONTAINER AL CENTRO. */
    marcoTiempo = crearTextoConFondo(
        this,
        0, //=============== TEMPORAL, LO REPOSICIONAMOS JUSTO DESPUES ============================
        50 - 8, //======== COLOCAMOS 50px DESDE EL TOPE, RESTAMOS pad (8) USADO INTERNAMENTE=======
        'Tiempo: ' + this.tiempoRestante,
        {
            fontSize: '2.5em',
            fontFamily: 'Arial',
            color: '#ffffff',
            stroke: '#000',
            strokeThickness: 6
        },
        16,      //======== RADIO
        0x000000,// ======= FONDO NEGRO
        0.6      //======== ALPHA
    );

    //================= CENTRAR HORIZONTALMENTE: container.x = centro - (textoWidth/2) - pad ====
    //========================== (pad EN crearTextoConFondo es 8) ===============================
    const pad = 8;
    marcoTiempo.container.x = Math.round(GAME_WIDTH / 2 - Math.ceil(marcoTiempo.txt.width) / 2 - pad);
    marcoTiempo.container.y = 50 - pad;
    marcoTiempo.container.setScrollFactor(0);
    marcoTiempo.container.setDepth(9999); // DETRAS DEL HUD

    /* ==========================================================
    ===============EVENTO REPETIRIVO QUE DESCUENTA CADA 1 SEGUNDO
   ============================================================== */
    //================ SE GUARDARA EN this.timerEvento PARA PODER DETENERLO/LIMPIARLO ==========
    this.timerEvento = this.time.addEvent({
        delay: 900,       //=============== MENOS PARA QUE SE PASE MAS RAPIDO LA CUENTA ========
        callback: () => {
            if (gameOver || pausado) return; //================= PROTECCION EXTRA ==============
            //=========================== RESTAMOS 1 SEGUNDO ===================================
            this.tiempoRestante--;

            //===================== ACTUALIZAMOS EL TEXTO DEL MARCADOR DE TIEMPO ===============
            marcoTiempo.txt.setText('Tiempo: ' + this.tiempoRestante);

            //======= REDIBUJAMOS FONDO Y RECALCAMOS LA CENTRICIDAD (EL ANCHO PUEDE CAMBIAR) ===
            if (marcoTiempo && marcoTiempo.container && marcoTiempo.container.redibujar) {
                marcoTiempo.container.redibujar();
                marcoTiempo.container.x = Math.round(GAME_WIDTH / 2 - Math.ceil(marcoTiempo.txt.width) / 2 - pad);
            }

            //=====SI QUEDAN MENOS DE 10 SEGUNDOS SE CAMBIA EL COLOR DEL TEXTO EN EL TIEMPO ====
            if (this.tiempoRestante <= 10) {
                marcoTiempo.txt.setStyle({ color: '#ff4444' });
            }

            //======================= SI LLEGA A 0 → GAME OVER (SI NO HA LLEGADO A PUNTOS)
            if (this.tiempoRestante <= 0) {
                //=================== ELIMINAMOS EL EVENTO Y FINALIZAMOS PARTIDA POR TIEMPO ====
                if (this.timerEvento) {
                    this.timerEvento.remove(false);
                }
                //=========================== LLAMAMOS A finPartida(false)=====================
                finPartida.call(this, false);
            }
        },
        callbackScope: this,
        loop: true
    });

    //=============================== GRUPO DE OBJETOS =======================================
    osos = this.physics.add.group({
        defaultKey: 'oso',
        maxSize: 40,
        runChildUpdate: false
    });

    //=========================== OVERLAP DE LOS OBJETOS UNIFICADO ===========================
    this.physics.add.overlap(jugador, osos, colisionGeneral, null, this);

    //=========================== GENERADOR DE OBJETOS ======================================
    this.time.addEvent({
        delay: 1800,
        callback: generarObjeto,
        callbackScope: this,
        loop: true
    });

    //=========================== PAUSA CON LA TECLA P ======================================
    this.input.keyboard.on('keydown-P', () => pausaJuego.call(this));
}

/* ==========================================================================================
======================== ANIMACIONES PARA SUMAR PUNTOS Y RESTAR VIDAS AL CHOCAR 
   ============================================================================== */
function colisionGeneral(jugador, obj) {
    //=========================== PROTECCIONES ==============================================
    if (!obj || obj.getData('handled')) return;
    obj.setData('handled', true);

    //==== CONSIDERAR ATACANDO SI LA TECLA ESTACIO ESTA isDown O LA ANIMACION ES 'attack'===
    const atacando = tecla_espacio.isDown || (jugador.anims.currentAnim && jugador.anims.currentAnim.key === 'attack');

    if (atacando) {
        recogerObjeto.call(this, obj);
    } else {
        recibirGolpe.call(this, obj);
    }
}

function recogerObjeto(obj) {
    const pts = obj.getData('puntos') || 0;
    this.puntos += pts;
    marcador.setText('Puntos: ' + this.puntos);

    //=========================== ESTO REPRODUCE EL SONIDO AL COGER PUNTOS=================
    if (this.sfx && this.sfx.punto) {
        //=== REPRODUCIR EFECTO GANAR PUNTOS (VOLUME AJUSTABLE EN CREAR())=================
        this.sfx.punto.play();
    }

    //=========================== ANIMACION DE COGER PUNTOS================================
    const texto = this.add.text(jugador.x, jugador.y - 80, '+' + pts, {
        fontSize: '4em',
        fontFamily: 'Arial',
        color: '#00ff00',
        stroke: '#000',
        strokeThickness: 6
    }).setOrigin(0.5);
    this.tweens.add({
        targets: texto,
        y: texto.y - 100,
        alpha: 0,
        duration: 800,
        ease: 'Power1',
        onComplete: () => texto.destroy()
    });

    //=========================== QUITAR OBJETOS DE FORMA SEGURA===========================
    if (obj.disableBody) obj.disableBody(true, true); else obj.destroy && obj.destroy();

    //=========== ESTO REDIBUJA EL TAMAÑO DEL MARCADOR PARA QUE SIGA EL TAMAÑO DEL TEXTO==== 
    if (marcoPuntos && marcoPuntos.container && marcoPuntos.container.redibujar) marcoPuntos.container.redibujar();

    //=========================== COMPROBACION DE VICTORIA POR PUNTOS=======================
    if (this.puntos >= PUNTOS_VICTORIA) {
        //=========================== EVENTO QUE DETIENE EL TIMER===========================
        if (this.timerEvento) this.timerEvento.remove(false);
        finPartida.call(this, true);
    }
}

function recibirGolpe(obj) {
    //=========================== ANIMACION DE -1 PARA LAS VIDAS===========================
    const texto = this.add.text(jugador.x, jugador.y - 80, '-1', {
        fontSize: '4em',
        fontFamily: 'Arial',
        color: '#ff4444',
        stroke: '#000',
        strokeThickness: 6
    }).setOrigin(0.5);
    this.tweens.add({
        targets: texto,
        y: texto.y - 80,
        alpha: 0,
        duration: 900,
        ease: 'Power1',
        onComplete: () => texto.destroy()
    });

    // =========================== SONIDO DE DAÑO ===========================================
    if (this.sfx && this.sfx.damage) {
        //======================= REPRODUCIR EFECTO DAÑO (VOLUMEN AJUSTABLE EN CREAR()) =====
        this.sfx.damage.play();
    }

    //=========================== QUITAR EL OBJETO DE FORMA SEGURA============
    if (obj.disableBody) obj.disableBody(true, true); else obj.destroy && obj.destroy();

    //=========================== RESTAR VIDA Y ACTUALIZAR TEXTO + REDIBUJAR FONDO
    this.vidas--;
    marcadorVidas.setText('Vidas: ' + this.vidas);
    if (marcoVidas && marcoVidas.container && marcoVidas.container.redibujar) marcoVidas.container.redibujar();

    if (this.vidas <= 0) {
        //============ DETIENE EL TIMER DEL JUEGO ===========
        if (this.timerEvento) this.timerEvento.remove(false);
        finPartida.call(this, false);
    }
}

/* ===========================================================================================
==========================================FUNCION GENERAR OBJETOS DE FORMA ALEATORIA EN TAMAÑO
   =========================================================================================== */
function generarObjeto() {
    if (gameOver) return;

    const esCoche = Phaser.Math.Between(0, 100) < 50;  //==== PROBABILIDAD ENTRE GENERAR COCHE U TRACTOR ==
    const key = esCoche ? 'coche' : 'oso';
    const escala = esCoche ? Phaser.Math.FloatBetween(2.1, 2.7) : Phaser.Math.FloatBetween(1.2, 1.8);
    const puntos = esCoche ? 200 : 100;
    const yoso = GAME_HEIGHT - 110;

    let obj = osos.getFirstDead();
    if (!obj) {
        obj = osos.create(GAME_WIDTH + 80, yoso, key);
    } else {
        obj.setTexture(key);
        obj.enableBody(true, GAME_WIDTH + 80, yoso, true, true);
    }

    if (!obj) return;

    obj.setActive(true);
    obj.setVisible(true);
    obj.setScale(escala);
    obj.setData('puntos', puntos);
    obj.setData('handled', false);

    if (obj.body) {
        obj.body.setAllowGravity(false);
        obj.body.setVelocityX(-200 - Math.random() * 120);
        obj.body.setBounce(0.6, 0);
        if (key === 'coche') {
            obj.body.setSize(10, 90);
            obj.body.setOffset(10, 30);
        } else {
            obj.body.setSize(10, 80);
            obj.body.setOffset(10,40);
        }
    }
}

/* =======================================================================
==========================================FUNCION ACTUALIZAR
   ======================================================================= */
function actualizar() {
    if (gameOver || pausado || !controlesActivos) return;

    const velocidadFondo = 3;

    if (controles.right.isDown) {
        fondo.tilePositionX += velocidadFondo;
        suelo.tilePositionX += velocidadFondo * 2.5;

        jugador.setFlipX(false); //============ SE MANTIENE DIRECCION NORMAL =======
        if (!jugador.anims.isPlaying || jugador.anims.currentAnim.key !== 'attack')
            jugador.anims.play('walk', true);
    }
    else if (controles.left.isDown) {
        fondo.tilePositionX -= velocidadFondo;
        suelo.tilePositionX -= velocidadFondo * 2.5;

        jugador.setFlipX(false); //==== HACE CAMINAR DE ESPALDAS (ANIMACION AL REVES)
        if (!jugador.anims.isPlaying || jugador.anims.currentAnim.key !== 'attack')
            jugador.anims.play('walk2', true);
    }
    else {
        if (!jugador.anims.isPlaying || jugador.anims.currentAnim.key !== 'attack')
            jugador.anims.play('idle', true);
    }

    if (Phaser.Input.Keyboard.JustDown(tecla_espacio)) {
        jugador.anims.play('attack', true);
        //============ REPRODUCE EL SONIDO DE ATAQUE AL INICIAR LA ANIMACION =======
        if (this.sfx && this.sfx.ataque) {
            this.sfx.ataque.play();
        }
    }
}


/* =======================================================================
==========================================CREAR TEXTO CON FONDO REDONDEADO
   ======================================================================= */
function crearTextoConFondo(scene, x, y, texto, estilo, radius = 12, colorFondo = 0x640000, alpha = 0.7) {
    //====================== CREAMOS EL TEXTO EN (0,0) DENTRO DEL CONTENEDOR =======
    const txt = scene.add.text(0, 0, texto, estilo).setOrigin(0, 0);

    //=========================== FONDEO GRAPHICS ==================================
    const bg = scene.add.graphics();

    //=========================== CONTENEDOR POSICIONADO EN (x,y) ==================
    const container = scene.add.container(x, y, [bg, txt]);

    //=========================== AJUSTA EL PADDING ================================
    const pad = 8;

    //============== FUNCION PARA REDIBUJAR EL FONDO SEGUN TAMAÑO DEL TEXTO=========
    container.redibujar = () => {
        bg.clear();
        bg.fillStyle(colorFondo, alpha);
        bg.fillRoundedRect(-pad, -pad, Math.ceil(txt.width) + pad * 2, Math.ceil(txt.height) + pad * 2, radius);
    };

    //=========================== DIBUJAR POR PRIMERA VEZ===========================
    container.redibujar();

    return { txt, bg, container };
}

/* ==============================================================================
==========================================PORTADA, EMPEZAR PAUSA Y FIN DE PARTIDA
   ============================================================================== */
function crearPortada() {
    this.physics.pause();
    this.time.paused = true;
    controlesActivos = false; //PARA QUE NO SE MUEVA LA CHICA EN LA PANTALLA DE INICIO

    const portada = this.add.container().setDepth(10000);
    const bg = this.add.image(GAME_WIDTH/2, GAME_HEIGHT/2, 'portrait')
        .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
        .setAlpha(0.9); 
    portada.add(bg);

    const titulo = this.add.text(GAME_WIDTH/2, GAME_HEIGHT/2 - 100, ' ', {
        fontSize: '6em',
        fontFamily: 'Arial',
        color: '#ff0044',
        stroke: '#000',
        strokeThickness: 8
    }).setOrigin(0.5);
    portada.add(titulo);

    //=================RUTINA PARA PULSAR ENTER PARA EMPEZAR===========================
    const inicio = this.add.text(GAME_WIDTH/2, GAME_HEIGHT/2 + 50, 'Pulsa ENTER para empezar', {
            fontSize: '5em',
            fontFamily: 'Arial',
            color: '#ffff00',
            stroke: '#000',
            strokeThickness: 8
    }).setOrigin(0.5);
    portada.add(inicio);

    this.tweens.add({ targets: inicio, alpha: 0.6, duration: 800, yoyo: true, repeat: -1 });

    const empezar = () => {
        this.input.keyboard.off('keydown-ENTER', empezar);
        this.tweens.add({
            targets: portada,
            alpha: 0,
            duration: 600,
            onComplete: () => {
                portada.destroy();
                this.physics.resume();
                this.time.paused = false;
                controlesActivos = true; //PARA QUE YA SE MUEVA LA CHICA DE NUEVO

                //===== PARA INICIAR MÚSICA DE FONDO (gstart) AL EMPEZAR EL JUEGO========
                //== SE REPRODUCE EN LOOP Y SEGUIRA SONANDO AUNQUE SUENEN OTROS EFECTOS==
                if (this.sfx && this.sfx.gstart) {
                        this.musicaJuego.play(); //INICIA LA MUSICA DEL JUEGO
                    //=ASEGURAMOS QUE ESTE EN PLAY (SI YA ESTABA SONANDO NO LA REINICIAMOS)==
                    if (!this.sfx.gstart.isPlaying) this.sfx.gstart.play();
                }
            }
        });
    };
    this.input.keyboard.once('keydown-ENTER', empezar);
}
//=============================RUTINA DE PAUSAR DE JUEGO ===========================


function pausaJuego() {

    if (gameOver) return;

    if (pausado) {
        this.physics.resume();
        this.time.paused = false;
        pausado = false;

        if (this.pausaOverlay) this.pausaOverlay.destroy();
        if (this.pausaTexto)   this.pausaTexto.destroy();


    
    // ==================PARA REANUDAR LA MUSICA DONDE  QUEDO =======================
    
        if (this.musicaJuego && this.musicaJuego.isPaused) {
        this.musicaJuego.resume();
    }

    }
    else  {
        this.physics.pause();
        this.time.paused = true;
        pausado = true;

        this.pausaOverlay = this.add.rectangle(
            GAME_WIDTH/2,
            GAME_HEIGHT/2,
            GAME_WIDTH*0.8,
            GAME_HEIGHT*0.6,
            0x000,
            0.8
        ).setDepth(9999);

        this.pausaTexto = this.add.text(
            GAME_WIDTH/2,
            GAME_HEIGHT/2,
            'PAUSA\nPulsa P para continuar',
            {
                fontSize: '5em',
                color: '#ff0000',
                align: 'center',
                stroke: '#000',
            strokeThickness: 8
            }
        ).setOrigin(0.5).setDepth(10000);
        // ==================PARA DETENER LA MUSICA ======================================
        if (this.musicaJuego && this.musicaJuego.isPlaying) {
        this.musicaJuego.pause();
        }
        
        
    }
}
//====================================RUTINA DE FIN DE PARTIDA===========================
function finPartida(victoria = false) {

    gameOver = true;
    this.physics.pause();
    this.time.paused = true;

    // ===========================DETIENE EL TIMER DEL JUEGO ============================
    if (this.timerEvento) this.timerEvento.remove(false);

    //====== STOP ALL —  PORQUE ANTES DE REPRODUCIR EL SONIDO DE FIN DE PARTIDA DEBEMOS==
    //=== SILENCIAR TODO PARA ASEGURARQUES QUE SOLO SUENE SONIDO DE VICTORIA O GAMEOVER==
    this.sound.stopAll();

    // =============================== MOSTRAR PORTADA DE GAME OVER =====================

    const portada = this.add.container().setDepth(10000);

    //=========================== FONDO DE PORTADA REUTILIZADO ===========================
    const bg = this.add.image(GAME_WIDTH/2, GAME_HEIGHT/2, 'portrait')
        .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
        .setAlpha(0.9);
    portada.add(bg);

    //=========================== MENSAJE DE TEXTO AL GANAR O CONSEGUIR VICTORIA==========
    const titulo = this.add.text(
        GAME_WIDTH/2,
        GAME_HEIGHT/2 - 100,
        victoria ? '¡VICTORIA!' : 'GAME OVER',
        {
            fontSize: '6em',
            fontFamily: 'Arial',
            color: victoria ? '#00ff00' : '#ff0000',
            stroke: '#000',
            strokeThickness: 8
        }
    ).setOrigin(0.5);
    portada.add(titulo);

    //=========================== MENSAJE TEXTO DE PUNTOS ==============================
    const subtitulo = this.add.text(
        GAME_WIDTH/2,
        GAME_HEIGHT/2 + 20,
        victoria ? ('Puntos: ' + this.puntos) : '',
        {
            fontSize: '3em',
            fontFamily: 'Arial',
            color: '#ffffff'
        }
    ).setOrigin(0.5);
    portada.add(subtitulo);

    // ==========================MENSAJE DE REINICIO===================================
    const reinicio = this.add.text(
        GAME_WIDTH/2,
        GAME_HEIGHT - 120,
        'Pulsa ENTER para reiniciar',
        {
            fontSize: '5em',
            fontFamily: 'Arial',
            color: '#ffff00',
            stroke: '#000',
            strokeThickness: 8
        }   
    ).setOrigin(0.5);
    portada.add(reinicio);

    this.tweens.add({
        targets: reinicio,
        alpha: 0.6,
        duration: 800,
        yoyo: true,
        repeat: -1
    });

    //======= PARA REPRODUCIR UNICAMENTE EL SONIDO DE VICTORIA O GAMEOVER (SIN LOOP)====
    if (victoria) {
        if (this.sfx && this.sfx.winner) this.sfx.winner.play();
    } else {
        if (this.sfx && this.sfx.gover) this.sfx.gover.play();
    }

    //======== REINICIAR AL PULSAR  ENTER===========================================
    this.input.keyboard.once('keydown-ENTER', () => {
        this.scene.restart();
    });
}
//=================ESTE ES EL FIN DEL PROGRAMA =====================================