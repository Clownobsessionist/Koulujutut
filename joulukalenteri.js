//TESTAUSTA VARTEN, poistetaan myöhemmin
function nollaaTeema() {
    localStorage.removeItem("kalenteriTeema");
    localStorage.removeItem("avatutLuukut");
    localStorage.removeItem("luukku15Klikattu");
    location.reload();
}


let avattuLuukku = null;
let nykyinenLuukku = null;
let luukku15Klikattu = localStorage.getItem("luukku15Klikattu") === "true";

const luukku15Kursori = document.getElementById("luukku15Kursori");

document.addEventListener("pointermove", function(e) {
    if (!luukku15Kursori) return;

    luukku15Kursori.style.left = e.clientX + "px";
    luukku15Kursori.style.top = e.clientY + "px";
});

document.querySelectorAll(".luukku").forEach(luukku => {

    luukku.addEventListener("mouseenter", function() {
        if (luukku15Klikattu && Number(luukku.textContent) === 15) {
            luukku.classList.add("luukku15-kursorilla");
            luukku15Kursori.classList.add("nakyva");
        }
    });

    luukku.addEventListener("mouseleave", function() {
        luukku.classList.remove("luukku15-kursorilla");

        if (Number(luukku.textContent) === 15) {
            luukku15Kursori.classList.remove("nakyva");
        }
    });
});

// tarkistetaan teema
const kalenteri = document.getElementById("kalenteri");

if (localStorage.getItem("kalenteriTeema") === "win98") {
    kalenteri.classList.remove("jouluteema");
    kalenteri.classList.add("win98");
}


// tarkistetaan onko avattuja luukkuja
let avatutLuukut = JSON.parse(localStorage.getItem("avatutLuukut")) || [];


// palautetaan avattujen luukkujen ulkoasu
document.querySelectorAll(".luukku").forEach(luukku => {
    const numero = Number(luukku.textContent);

    if (avatutLuukut.includes(numero)) {
        luukku.classList.add("avattu");
    }
});


// luukun avaaminen
function avaaLuukku(numero) {

    //Päivämäärä
    const nyt = new Date();
    const paiva = nyt.getDate();
    const kuukausi = nyt.getMonth() + 1;

    
    if (kuukausi !== 12) {
        naytaVirhe("Kalenteri aukeaa joulukuussa!");
        return;
    }

    //if (paiva < numero) {
    //    naytaVirhe("Tätä ei voi avata vielä!");
    //    return;
    //}

    // haetaan luukun sisältö
    const luukku = luukut[numero]

    // jos luukkua ei ole
    if (!luukku) {
    naytaVirhe("Luukun sisältöä ei löytynyt!");
    return;
    }

    // aktivoidaan luukku 15:n busy-kursori pysyvästi
    if (numero === 15 && !luukku15Klikattu) {
        luukku15Klikattu = true;
        localStorage.setItem("luukku15Klikattu", "true");

        document.querySelectorAll(".luukku").forEach(elementti => {
            if (Number(elementti.textContent) === 15) {
                elementti.classList.add("luukku15-busy");
            }
        });
    }

    //tallennetaan nykyinen luukku
    avattuLuukku = numero;
    nykyinenLuukku = luukku;
    
    // tallennetaan avattu luukku
    if (!avatutLuukut.includes(numero)) {
        avatutLuukut.push(numero);
        localStorage.setItem("avatutLuukut", JSON.stringify(avatutLuukut));
    }

    // muutetaan luukun ulkoasu
    document.querySelectorAll(".luukku").forEach(luukku => {
        if (Number(luukku.textContent) === numero) {
            luukku.classList.add("avattu");
        }
    });

    // näytetään luukun teksti
    document.getElementById("popupTeksti").textContent = luukku.teksti;

    if (localStorage.getItem("kalenteriTeema") !== "win98") {
            // ensimmäisellä kerralla näytetään teemanvaihtoilmoitus
            avaaPopup("teemaPopup");
        } else {
            // myöhemmillä kerroilla näytetään suoraan luukun sisältö
            suoritaToiminnallisuus();
    }
}


// virhe
function naytaVirhe(viesti) {
    document.getElementById("virheteksti").textContent = viesti;
    avaaPopup("virhePopup");
}


function vaihdaTeemaJaJatka() {
    kalenteri.classList.remove("jouluteema");
    kalenteri.classList.add("win98");
    localStorage.setItem("kalenteriTeema", "win98");
    suljePopup("teemaPopup");
    suoritaToiminnallisuus();
}

// tarkistetaan onko luukulla toiminnallisuus
function suoritaToiminnallisuus() {

    if (typeof nykyinenLuukku.toiminto === "function") {
        nykyinenLuukku.toiminto(jatkaTekstiin);
    } else {
        jatkaTekstiin();
    }
}

// katsotaan onko luukulla tekstipop-uppia erikseen
function jatkaTekstiin() {

    if (nykyinenLuukku.teksti) {
        document.getElementById("popupTeksti").textContent = nykyinenLuukku.teksti;
        avaaPopup("luukkuPopup");
    } else {
        jatkaKuvaan();
    }
}

// katsotaan onko kuvaa
function jatkaKuvaan() {

    suljePopup("luukkuPopup");

    if (nykyinenLuukku.kuva) {
        document.getElementById("luukunKuva").src = nykyinenLuukku.kuva;
        avaaPopup("kuvaPopup");
    } else {
        suljeKaikkiPopupit();
    }
}


// sulku
function suljePopup(id) {
    document.getElementById(id).style.display = "none";
}

// sulkee kaiken viimeisen pop-upin ok ja ruksipainikkeista
function suljeKaikkiPopupit() {
    document.querySelectorAll(".popup").forEach(popup => {
        popup.style.display = "none";
    });

    aktiivisetAanet.forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
    });

    aktiivisetAanet = [];
    
    // pysäytetään Wii-kuvien luominen
    if (wiiAjastin !== null) {
        clearInterval(wiiAjastin);
        wiiAjastin = null;
    }

    // poistetaan kaikki Wii-kuvat
    const wiiLaatikko = document.getElementById("wiivyory");
    if (wiiLaatikko) {
        wiiLaatikko.innerHTML = "";
    }

    // Palautetaan sivun vierittäminen
    document.body.style.overflow = "";
    
}

// pop-upien siirtäminen (tekoälyn apua käytetty, kiitos ja näkemiin)
document.querySelectorAll(".popup").forEach(popup => {

    const otsikko = popup.querySelector(".popup-otsikko");

    let siirretaanko = false;
    let offsetX = 0;
    let offsetY = 0;

    otsikko.addEventListener("pointerdown", function(e) {

        if (e.target.closest(".popup-ruksi")) {
            return;
        }

        const rect = popup.getBoundingClientRect();

        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;

        popup.style.transform = "none";
        popup.style.left = rect.left + "px";
        popup.style.top = rect.top + "px";

        siirretaanko = true;
        otsikko.setPointerCapture(e.pointerId);
    });

    otsikko.addEventListener("pointermove", function(e) {

        if (!siirretaanko) return;

        if (e.buttons === 0) {
            siirretaanko = false;
            return;
        }

        popup.style.left = (e.clientX - offsetX) + "px";
        popup.style.top = (e.clientY - offsetY) + "px";
    });
});


// varmistetaan että pop-upit aukeaa aina keskelle
function avaaPopup(id) {
    const popup = document.getElementById(id);
    popup.style.left = "50%";
    popup.style.top = "50%";
    popup.style.transform = "translate(-50%, -50%)";
    popup.style.display = "flex";    
}


// määritellään luukkujen sisältö, tänne tulee teksti pop-upille ja luukkujen kuvasisällöt
const luukut = {
    1: {
        toiminto: null,
        teksti: "Happy holidays!",
        kuva: "kuvat/luukku1.png"
    },
    2: {
        toiminto: null,
        teksti: "404 ei oo nettiä! :(",
        kuva: "kuvat/luukku2.png" 
    },
    3: {
        toiminto: dialUp,
        teksti: "",
        kuva: "kuvat/dialup.gif"
    },
    4: {
        toiminto: null,
        teksti: "",
        kuva: "kuvat/luukku4.png"
    },
    5: {
        toiminto: null,
        teksti: "Pick up yo phone!",
        kuva: "kuvat/luukku5.png"
    },
    6: {
        toiminto: suomiPrkl,
        teksti: "",
        kuva: "kuvat/FI.gif"
    },
    7: {
        toiminto: null,
        teksti: "Onko nälkä?",
        kuva: "kuvat/luukku7.png"
    },
    8: {
        toiminto: null,
        teksti: "Voidaanko kaivaa vanha DVD?",
        kuva: "kuvat/luukku8.png"
    },
    9: {
        toiminto: errorTulva,
        teksti: "",
        kuva: ""
    },
    10: {
        toiminto: null,
        teksti: "Oota mä avaan mun tietokoneen",
        kuva: "kuvat/luukku10.png"
    },
    11: {
        toiminto: msnluukku,
        teksti: "",
        kuva: ""
    },
    12: {
        toiminto: null,
        teksti: "Voiks sä piratoida mulle Joulumaan plis",
        kuva: "kuvat/luukku12.png"
    },
    13: {
        toiminto: luukku13Flashbang,
        teksti: "",
        kuva: ""
    },
    14: {
        toiminto: null,
        teksti: "Hys. Se kuuntelee.",
        kuva: "kuvat/luukku14.png"
    },
    15: {
        toiminto: Windowse,
        teksti: "",
        kuva: "kuvat/luukku3.jpg",
        kursori: "wait" 
    },
    16: {
        toiminto: null,
        teksti: "“I am sorry “Flappy Bird” users, 22 hours from now, I will take “Flappy Bird” down. I cannot take this anymore.",
        kuva: "kuvat/luukku16.png"
    },
    17: {
        toiminto: youAreAnIdiot,
        teksti: "",
        kuva: ""
    },
    18: {
        toiminto: null,
        teksti: "Miu miu mf",
        kuva: "kuvat/luukku18.png"
    },
    19: {
        toiminto: null,
        teksti: "♪♫ “Joulumaa on muutakin kuin tunturi ja lunta, Joulumaa on ihmismielen rauhan valtakunta, Eikä sinne matka silloin kovin kauan kestä, Joulumaa jos jokaiselta löytyy sydämestä…” ♫♪" ,
        kuva: "kuvat/luukku19.png"
    },
    20: {
        toiminto: wiiLuukku,
        teksti: "Wiiiiiiiiiiiiiiiiii",
        kuva: ""
    },
    21: {
        toiminto: null,
        teksti: "Valoa vuoden pimeimpään päivään!",
        kuva: "kuvat/luukku21.png"
    },
    22: {
        toiminto: AOLmail,
        teksti: "✉︎ You've got mail!",
        kuva: ""
    },
    23: {
        toiminto: null,
        teksti: "Om nom nom",
        kuva: "kuvat/luukku23.png"
    },
    24: {
        toiminto: luukku24Lumisade,
        teksti: "Hyvää joulua!",
        kuva: ""
    }
}


//luukkujen toiminnot

// YOU ARE AN IDIOT
function youAreAnIdiot(jatka) {

    let avausLaskuri = 0;
    const maksimimaara = 23;

    function luoIdiotPopup() {

        const ikkuna = document.createElement("div");
        ikkuna.classList.add("idiot-ikkuna");

        // asetetaan popup satunnaiseen kohtaan näytöllä
        const maxX = window.innerWidth - 350;
        const maxY = window.innerHeight - 220;

        const satunnainenX = Math.random() * maxX;
        const satunnainenY = Math.random() * maxY;

        ikkuna.style.left = satunnainenX + "px";
        ikkuna.style.top = satunnainenY + "px";

        ikkuna.innerHTML = `
            <div class="idiot-hymio">☺ ☺ ☺</div>
            <p>YOU ARE AN IDIOT!</p>
            <button>Sulje</button>
        `;

        ikkuna.querySelector("button").addEventListener("click", function() {

            if (avausLaskuri < maksimimaara) {
                avausLaskuri++;
                luoIdiotPopup();
            } else {
                document.getElementById("idiotPopupit").innerHTML = "";
                jatka();
            }

        });

        document.getElementById("idiotPopupit").appendChild(ikkuna);
    }

    luoIdiotPopup();
}


// ERRORTULVA
let hiiriX = window.innerWidth / 2;
let hiiriY = window.innerHeight / 2;

document.addEventListener("pointermove", function(e) {
    hiiriX = e.clientX;
    hiiriY = e.clientY;
});

function errorTulva(jatka) {
    const maara = 200;
    const karkumatka = 50;
    const lahestymisEtaisyys = 500;

    let laskuri = 0;
    let valmis = false;
    let aktiivinenIkkuna = null;
    let pakenee = false;
    let hiirenKuuntelija = null;

    const container = document.getElementById("errorPopupit");
    container.innerHTML = "";

    function rajaaSijainti(x, y) {
        return {
            x: Math.max(0, Math.min(x, window.innerWidth - 350)),
            y: Math.max(0, Math.min(y, window.innerHeight - 180))
        };
    }

    function luoVirheikkuna(x, y) {
        if (laskuri >= maara) return null;

        const ikkuna = document.createElement("div");
        ikkuna.classList.add("popup", "errorTulva-popup");

        const sijainti = rajaaSijainti(x, y);

        ikkuna.style.left = sijainti.x + "px";
        ikkuna.style.top = sijainti.y + "px";
        ikkuna.style.transform = "none";
        ikkuna.style.zIndex = 300 + laskuri;

        ikkuna.innerHTML = `
            <div class="popup-otsikko">
                <span>System Error</span>
                <button class="popup-ruksi" disabled>×</button>
            </div>

            <div class="error-sisalto">
                <div class="error-ikoni">✖</div>
                <p>The application has performed an illegal operation.</p>
            </div>

            <button class="error-ok" disabled>OK</button>
        `;

        ikkuna.querySelectorAll("button").forEach(nappi => {
            nappi.addEventListener("click", function() {
                if (!valmis) return;

                document.removeEventListener("pointermove", hiirenKuuntelija);
                container.innerHTML = "";
                jatka();
            });
        });

        container.appendChild(ikkuna);
        laskuri++;

        if (laskuri === maara) {
            valmis = true;

            container.querySelectorAll("button").forEach(nappi => {
                nappi.disabled = false;
            });
        }

        return ikkuna;
    }

    function pakene(e) {
        if (valmis || !aktiivinenIkkuna || pakenee) return;

        const nappi = aktiivinenIkkuna.querySelector(".error-ok");
        const rect = nappi.getBoundingClientRect();

        const lahella =
            e.clientX >= rect.left - lahestymisEtaisyys &&
            e.clientX <= rect.right + lahestymisEtaisyys &&
            e.clientY >= rect.top - lahestymisEtaisyys &&
            e.clientY <= rect.bottom + lahestymisEtaisyys;

        if (!lahella) return;

        pakenee = true;

        const vanhaX = parseFloat(aktiivinenIkkuna.style.left);
        const vanhaY = parseFloat(aktiivinenIkkuna.style.top);

        const keskX = vanhaX + 175;
        const keskY = vanhaY + 90;

        let dx = keskX - e.clientX;
        let dy = keskY - e.clientY;

        const pituus = Math.hypot(dx, dy);

        if (pituus !== 0) {
            dx /= pituus;
            dy /= pituus;
        }

        let uusiX = vanhaX + dx * karkumatka;
        let uusiY = vanhaY + dy * karkumatka;

        // Käännetään liikesuunta, jos ikkuna törmää reunaan
        if (uusiX < 0 || uusiX > window.innerWidth - 350) {
            dx *= -1;
            uusiX = vanhaX + dx * karkumatka;
        }

        if (uusiY < 0 || uusiY > window.innerHeight - 180) {
            dy *= -1;
            uusiY = vanhaY + dy * karkumatka;
        }

        const uusiSijainti = rajaaSijainti(uusiX, uusiY);

        luoVirheikkuna(vanhaX, vanhaY);

        aktiivinenIkkuna.style.transition =
            "left 0.1s ease, top 0.1s ease";

        aktiivinenIkkuna.style.zIndex = 300 + maara;
        aktiivinenIkkuna.style.left = uusiSijainti.x + "px";
        aktiivinenIkkuna.style.top = uusiSijainti.y + "px";

        setTimeout(function() {
            pakenee = false;
        }, 50);
    }

    aktiivinenIkkuna = luoVirheikkuna(
        (window.innerWidth - 350) / 2,
        (window.innerHeight - 180) / 2
    );

    hiirenKuuntelija = pakene;
    document.addEventListener("pointermove", hiirenKuuntelija);
}

function vaihdaTeemaJaAvaaLuukku() {
    kalenteri.classList.remove("jouluteema");
    kalenteri.classList.add("win98");
    localStorage.setItem("kalenteriTeema", "win98");
    suljePopup("teemaPopup");
    avaaPopup("luukkuPopup");
}

// varmistetaan että pop-upit aukeaa aina keskelle
function avaaPopup(id) {
    const popup = document.getElementById(id);
    popup.style.left = "50%";
    popup.style.top = "50%";
    popup.style.transform = "translate(-50%, -50%)";
    popup.style.display = "flex";    
}


// ÄÄNET
let aktiivisetAanet = [];

function dialUp(){
    let audio = new Audio("audio/dial-up.mp3");
    aktiivisetAanet.push(audio);
    audio.volume = 0.2;
    audio.play();
    jatkaKuvaan();}

function suomiPrkl(){
    let audio = new Audio("audio/maamme.mp3");
    aktiivisetAanet.push(audio);
    audio.volume = 0.5;
    audio.play();

    jatkaKuvaan();}

function msnMes(){
    let audio = new Audio("audio/msn.mp3");
    aktiivisetAanet.push(audio);
    audio.volume = 1.0;
    audio.play();
}

function AOLmail(){
    let audio = new Audio("audio/yougotmail.mp3");
    aktiivisetAanet.push(audio);
    Audio.volume = 0.5;
    audio.play();
    jatkaTekstiin();
}

function Windowse(){
    let audio = new Audio("audio/XPerror.mp3");
    aktiivisetAanet.push(audio);
    audio.volume = 0.5;
    audio.play();
}

function Wii(){
    let audio = new Audio("audio/MiiPlaza.mp3");
    aktiivisetAanet.push(audio);
    audio.play();
}

function luukku13Flashbang() {
    // Välivaihe 3: poistetaan mahdollinen edellisen animaation peite
    const vanhaPeite = document.getElementById("luukku13Flash");

    if (vanhaPeite) {
        vanhaPeite.remove();
    }

    // Välivaihe 3: luodaan näytön päälle kevyt valkoinen peite
    const peite = document.createElement("div");
    peite.id = "luukku13Flash";
    peite.setAttribute("aria-hidden", "true");
    peite.style.position = "fixed";
    peite.style.inset = "0";
    peite.style.backgroundColor = "white";
    peite.style.opacity = "0";
    peite.style.pointerEvents = "none";
    peite.style.zIndex = "9999";
    document.body.appendChild(peite);

    // Välivaihe 4: kunnioitetaan vähennetyn liikkeen asetusta
    const kesto = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1000
        : 13000;

    // Välivaihe 5: väläytetään kerran ja häivytetään peite
    const animaatio = peite.animate(
        [
            { opacity: 0 },
            { opacity: 1, offset: 0.05 },
            { opacity: 0 }
        ],
        { duration: 500, easing: "linear" }
    );

    // Välivaihe 6: poistetaan peite animaation päätyttyä
    animaatio.onfinish = function () {
        peite.remove();
    };
}

function luukku24Lumisade() {
    // Välivaihe 7: estetään usean lumisadeanimaation käynnistyminen
    if (document.getElementById("luukku24Lumisade")) {
        return;
    }

    // Välivaihe 8: luodaan koko näytön läpinäkyvä lumikerros
    const canvas = document.createElement("canvas");
    canvas.id = "luukku24Lumisade";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "9998";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        canvas.remove();
        throw new Error("Lumisadeanimaation canvas-kontekstin luominen epäonnistui.");
    }

    let leveys = window.innerWidth;
    let korkeus = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vahennettyLiike =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hiutaleita = vahennettyLiike ? 35 : 85;
    const nopeusKerroin = vahennettyLiike ? 0.35 : 1;
    const hiutaleet = [];

    // Välivaihe 9: sovitetaan canvas ikkunan kokoon
    function sovitaKoko() {
        leveys = window.innerWidth;
        korkeus = window.innerHeight;
        canvas.width = Math.floor(leveys * dpr);
        canvas.height = Math.floor(korkeus * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    sovitaKoko();
    window.addEventListener("resize", sovitaKoko);

    // Välivaihe 10: luodaan hiutaleet satunnaisiin paikkoihin
    for (let i = 0; i < hiutaleita; i++) {
        hiutaleet.push({
            x: Math.random() * leveys,
            y: Math.random() * korkeus,
            sade: 1 + Math.random() * 2.5,
            nopeus: (0.6 + Math.random() * 1.4) * nopeusKerroin,
            tuuli: (Math.random() - 0.5) * 0.6,
            vaihe: Math.random() * Math.PI * 2
        });
    }

    // Välivaihe 11: piirretään ja liikutetaan hiutaleita jatkuvasti
    function piirraLumisade() {
        ctx.clearRect(0, 0, leveys, korkeus);
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";

        hiutaleet.forEach(hiutale => {
            hiutale.y += hiutale.nopeus;
            hiutale.x += hiutale.tuuli + Math.sin(hiutale.y * 0.01 + hiutale.vaihe) * 0.3;

            if (hiutale.y > korkeus + hiutale.sade) {
                hiutale.y = -hiutale.sade;
                hiutale.x = Math.random() * leveys;
            }

            if (hiutale.x < -hiutale.sade) {
                hiutale.x = leveys + hiutale.sade;
            } else if (hiutale.x > leveys + hiutale.sade) {
                hiutale.x = -hiutale.sade;
            }

            ctx.beginPath();
            ctx.arc(hiutale.x, hiutale.y, hiutale.sade, 0, Math.PI * 2);
            ctx.fill();
        });

        requestAnimationFrame(piirraLumisade);
    }

    piirraLumisade();
    jatkaTekstiin()
}

function msnpopup(){
        const ikkuna = document.createElement("div");
        ikkuna.classList.add("msn-ikkuna");
 ikkuna.innerHTML = `
<div id="msnPopup" class="msn-popup">
  <div class="msn-header">
    <div class="msn-title-group">
      <span class="msn-icon">👥</span>
      <span class="msn-title">Windows Live Messenger</span>
    </div>
    <button class="msn-close" aria-label="Sulje">×</button>
  </div>

  <div class="msn-body">
    <div class="msn-avatar-frame">
      <img src="kuvat/santa.jpeg" alt="Profiilikuva" class="msn-avatar">
    </div>
    
    <div class="msn-message">
      <div class="msn-username">Santa</div>
      <div class="msn-status">has just signed in.</div>
    </div>
  </div>
  </div>`;
  const suljeNappi = ikkuna.querySelector(".msn-close");
  suljeNappi.addEventListener("click", () => {ikkuna.remove();
  });
  document.body.appendChild(ikkuna);
}

function msnluukku(){
    msnMes();
    msnpopup();
}

// wii
let wiiAjastin = null;

function wiiVyory() {
    const laatikko = document.getElementById("wiivyory");

    if (!laatikko) {
        console.error("HTML:stä puuttuu elementti id='wiivyory'!");
        return;
    }

    wiiAjastin = setInterval(function() {
        const kuva = document.createElement("img");

        kuva.src = "kuvat/WiiRemote.png";
        kuva.classList.add("vyory-kuva");

        const koko = 70 + Math.random() * 100;
        const vasen = Math.random() * (window.innerWidth - koko);
        const putoama = window.innerHeight - koko - Math.random() * 100;

        kuva.style.width = koko + "px";
        kuva.style.left = vasen + "px";
        kuva.style.top = "0px";

        kuva.style.setProperty("--putoama", putoama + "px");
        kuva.style.setProperty("--kaanto", (Math.random() * 90 - 45) + "deg");

        laatikko.appendChild(kuva);

    }, 100);
}

function wiiLuukku() {
    document.body.style.overflow = "hidden";
    Wii();
    wiiVyory();
    jatkaTekstiin();
}