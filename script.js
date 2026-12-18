(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);
  const numberFrom = (selector, fallback = 0) => {
    const value = Number($(selector).value);
    return Number.isFinite(value) ? value : fallback;
  };
  const format = (value, digits = 1) => Number(value).toFixed(digits);

  const menuToggle = $(".menu-toggle");
  const navLinks = $("#primary-nav");
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Hap navigimin" : "Mbyll navigimin");
    navLinks.classList.toggle("open", !expanded);
  });
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Hap navigimin");
      navLinks.classList.remove("open");
    });
  });

  const tabs = $$(".lab-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute("aria-controls"));
        panel.hidden = !selected;
        panel.classList.toggle("active", selected);
      });
    });
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = (Array.from(tabs).indexOf(tab) + direction + tabs.length) % tabs.length;
      tabs[next].focus();
      tabs[next].click();
    });
  });
  tabs.forEach((tab, index) => { tab.tabIndex = index === 0 ? 0 : -1; });

  function updateForce() {
    const mass = Math.max(0, numberFrom("#mass-input"));
    const acceleration = Math.max(0, numberFrom("#acceleration-input"));
    const force = mass * acceleration;
    $("#force-result").innerHTML = `${format(force)} <small>N</small>`;
    $("#force-bar").style.width = `${Math.min(force / 2, 100)}%`;
  }
  function updateVelocity() {
    const distance = Math.max(0, numberFrom("#velocity-distance"));
    const time = numberFrom("#velocity-time");
    $("#velocity-result").textContent = time > 0 ? `${format(distance / time)} m/s` : "Koha duhet të jetë më e madhe se zero";
  }
  ["#mass-input", "#acceleration-input"].forEach((selector) => $(selector).addEventListener("input", updateForce));
  ["#velocity-distance", "#velocity-time"].forEach((selector) => $(selector).addEventListener("input", updateVelocity));

  function updateCircuit() {
    const voltage = Math.max(0, numberFrom("#voltage-input"));
    const resistance = Math.max(0.1, numberFrom("#resistance-input", 0.1));
    const current = voltage / resistance;
    const power = voltage * current;
    $("#current-result").innerHTML = `${format(current, 2)} <small>A</small>`;
    $("#power-result").textContent = `${format(power)} W`;
    $("#current-bar").style.width = `${Math.min(current / 0.5, 100)}%`;
    $("#circuit-led").style.opacity = String(Math.min(0.25 + current / 3, 1));
  }
  ["#voltage-input", "#resistance-input"].forEach((selector) => $(selector).addEventListener("input", updateCircuit));

  const shoulderInput = $("#shoulder-angle");
  const elbowInput = $("#elbow-angle");
  function updateArm() {
    const shoulder = Number(shoulderInput.value);
    const elbow = Number(elbowInput.value);
    const shoulderRad = shoulder * Math.PI / 180;
    const elbowRad = elbow * Math.PI / 180;
    const x = 0.8 * Math.cos(shoulderRad) + 0.6 * Math.cos(shoulderRad + elbowRad);
    const y = 0.8 * Math.sin(shoulderRad) + 0.6 * Math.sin(shoulderRad + elbowRad);
    $("#shoulder-value").textContent = `${shoulder}°`;
    $("#elbow-value").textContent = `${elbow}°`;
    $("#arm-position").innerHTML = `x ${format(x, 2)} <small>m</small>`;
    $("#arm-y").textContent = `y ${format(y, 2)} m`;
    $("#robot-link-one").style.transform = `rotate(${-shoulder}deg)`;
    $("#robot-link-two").style.transform = `rotate(${-elbow}deg)`;
  }
  shoulderInput.addEventListener("input", updateArm);
  elbowInput.addEventListener("input", updateArm);

  const sensorInput = $("#sensor-distance");
  function updateSensor() {
    const distance = Number(sensorInput.value) / 100;
    const echoMs = (2 * distance / 343) * 1000;
    const label = `${format(distance, 2)} m`;
    $("#sensor-distance-label").textContent = label;
    $("#echo-time").innerHTML = `${format(echoMs, 2)} <small>ms</small>`;
    $("#sensor-range").textContent = label;
    $("#sensor-line-label").textContent = label;
    const targetPosition = 30 + (Number(sensorInput.value) - 10) / 390 * 53;
    $(".sensor-target").style.right = `${100 - targetPosition}%`;
    $(".distance-line").style.right = `${100 - targetPosition + 3}%`;
  }
  sensorInput.addEventListener("input", updateSensor);

  const applicationData = {
    arm: {
      number: "01 / AUTOMATIZIMI",
      title: "Krahët robotikë industrialë",
      accent: "#5de0f7",
      summary: "Në një qelizë prodhimi, krahu robotik merr pjesë, i lëviz në pozicion dhe kryen të njëjtën detyrë me saktësi. Çdo nyje drejtohet nga motorë dhe kontrollohet për të arritur trajektoren e kërkuar.",
      explanation: "Motori ushtron forcë në një largësi nga boshti i nyjes, duke krijuar moment rrotullues. Kontrolluesi llogarit pozicionin e secilit segment dhe enkoderët matin pozicionin real për të korrigjuar gabimin.",
      principles: ["Momenti i forcës", "Kinematika", "Ligji i dytë i Njutonit", "Reagimi kthyes"],
      formula: "τ = m × g × r",
      sliderLabel: "Masa e ngarkesës",
      min: 1,
      max: 12,
      step: 0.5,
      value: 4,
      unit: "kg",
      note: "Model ideal i ngarkesës me krah horizontal 0.35 m. Nuk përfshin masën e segmenteve, fërkimin apo përshpejtimin e krahut.",
      calculate: (mass) => {
        const weight = mass * 9.81;
        const torque = weight * 0.35;
        return {
          primary: `${format(torque, 1)} N·m`,
          secondary: `Pesha: ${format(weight, 1)} N · krah horizontal: 0.35 m`,
          meter: torque / (12 * 9.81 * 0.35) * 100
        };
      },
      svg: '<svg viewBox="0 0 360 200"><path d="M22 174h316" stroke="#31546a" stroke-width="2"/><path d="M112 164h90l20 12H92z" fill="#163a50" stroke="currentColor"/><path d="M145 160l-22-75 24-7 29 70" fill="#156e91" stroke="currentColor" stroke-width="3"/><circle cx="142" cy="82" r="13" fill="#092033" stroke="currentColor" stroke-width="4"/><path d="M150 76l71-57 17 18-68 58z" fill="#1683a8" stroke="currentColor" stroke-width="3"/><circle cx="226" cy="27" r="11" fill="#092033" stroke="currentColor" stroke-width="4"/><path d="M235 22l51-10 5 10-48 18z" fill="#b9f4ff" stroke="currentColor" stroke-width="2"/><path d="M139 82A55 55 0 0 1 173 38" fill="none" stroke="#ffc46b" stroke-width="2" stroke-dasharray="4 5"/><path d="M166 42l8-5-1 10" fill="#ffc46b"/><text x="66" y="62" fill="#ffc46b" font-size="12" font-family="monospace">τ = rF</text><circle cx="142" cy="82" r="3" fill="#eaffff"/><circle cx="226" cy="27" r="3" fill="#eaffff"/></svg>'
    },
    vehicle: {
      number: "02 / LËVIZSHMËRIA",
      title: "Automjetet autonome",
      accent: "#a7a5ff",
      summary: "Një automjet autonom ndërthur kamerat, radarët dhe sensorët e largësisë për të kuptuar trafikun. Kur zbulohet pengesë, sistemi vlerëson distancën dhe shpejtësinë për të vendosur kur duhet frenuar.",
      explanation: "Energjia kinetike e makinës duhet të shpërndahet gjatë frenimit. Në një model të thjeshtë, fërkimi mes gomave dhe rrugës përcakton ngadalësimin maksimal; shpejtësia më e madhe rrit ndjeshëm largësinë e frenimit.",
      principles: ["Ligji i dytë i Njutonit", "Fërkimi", "Energjia kinetike", "Matja e largësisë"],
      formula: "d = v² / (2 μ g)",
      sliderLabel: "Shpejtësia e makinës",
      min: 10,
      max: 120,
      step: 5,
      value: 50,
      unit: "km/h",
      note: "Vlerësim teorik i largësisë së frenimit në rrugë të thatë (μ = 0.70). Nuk përfshin kohën e reagimit të sistemit apo gjendjen reale të rrugës.",
      calculate: (speedKmh) => {
        const speed = speedKmh / 3.6;
        const distance = speed * speed / (2 * 0.7 * 9.81);
        return {
          primary: `${format(distance, 1)} m`,
          secondary: `Largësia teorike e frenimit · ngadalësimi ≈ 6.87 m/s²`,
          meter: distance / ((120 / 3.6) ** 2 / (2 * 0.7 * 9.81)) * 100
        };
      },
      svg: '<svg viewBox="0 0 360 200"><path d="M18 162h324" stroke="#405272" stroke-width="2"/><path d="M67 116h172l25 23H52z" fill="#282849" stroke="currentColor" stroke-width="2"/><path d="M101 91h95l28 25H79z" fill="#343663" stroke="currentColor" stroke-width="2"/><circle cx="99" cy="143" r="17" fill="#091522" stroke="#dce8ff" stroke-width="4"/><circle cx="222" cy="143" r="17" fill="#091522" stroke="#dce8ff" stroke-width="4"/><path d="M251 94l47-27m-45 38 62-2m-65 14 48 24" stroke="currentColor" stroke-width="2" opacity=".8"/><path d="M285 54l6-9 5 9m15 17 8-7 3 10m-37 48 10-3-3 10" fill="none" stroke="#ffc46b" stroke-width="2"/><path d="M51 177h220" stroke="#6b749d" stroke-dasharray="5 7"/><text x="267" y="174" fill="#d4d7ff" font-size="11" font-family="monospace">d = v²/2μg</text><circle cx="309" cy="101" r="5" fill="#ff91a9"/></svg>'
    },
    conveyor: {
      number: "03 / PRODHIMI",
      title: "Automatizimi i transportuesit",
      accent: "#ffc46b",
      summary: "Rripi transportues lëviz produktet nga një stacion pune te tjetri. Sensorët fotoelektrikë zbulojnë kalimin e çdo objekti, ndërsa motori mban ritmin e linjës.",
      explanation: "Motori duhet të kapërcejë fërkimin dhe të ruajë shpejtësinë e rripit. Fuqia mekanike e kërkuar varet nga forca kundërshtuese dhe shpejtësia: kur rripi ecën më shpejt, kërkohet më shumë fuqi.",
      principles: ["Fërkimi", "Momenti i motorit", "Fuqia mekanike", "Sensorë optikë"],
      formula: "P = F × v  ·  F ≈ μmg",
      sliderLabel: "Shpejtësia e rripit",
      min: 0.1,
      max: 1.5,
      step: 0.1,
      value: 0.7,
      unit: "m/s",
      note: "Model i thjeshtuar: ngarkesë 8 kg dhe koeficient fërkimi 0.25. Nuk përfshin inercinë e rripit dhe humbjet në kushineta.",
      calculate: (speed) => {
        const force = 0.25 * 8 * 9.81;
        const power = force * speed;
        return {
          primary: `${format(power, 1)} W`,
          secondary: `Fuqia minimale e modeluar · forcë kundërshtuese ≈ ${format(force, 1)} N`,
          meter: power / (0.25 * 8 * 9.81 * 1.5) * 100
        };
      },
      svg: '<svg viewBox="0 0 360 200"><path d="M42 136h270" stroke="currentColor" stroke-width="5"/><path d="M42 136a18 18 0 0 1 0-36m270 36a18 18 0 0 0 0-36" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="43" cy="118" r="11" fill="#091522" stroke="#ffe0a6" stroke-width="3"/><circle cx="312" cy="118" r="11" fill="#091522" stroke="#ffe0a6" stroke-width="3"/><path d="M98 88h38v39H98zm73-15h38v54h-38zm77 16h31v38h-31z" fill="#765331" stroke="#ffe0a6" stroke-width="2"/><path d="M127 157h95" stroke="#e0b367" stroke-width="2"/><path d="M215 151l10 6-10 6" fill="none" stroke="#e0b367" stroke-width="2"/><path d="M41 118a18 18 0 1 1 4 12" fill="none" stroke="#9bb7c8" stroke-width="3"/><text x="244" y="180" fill="#ffe0a6" font-size="12" font-family="monospace">P = Fv</text><circle cx="142" cy="65" r="5" fill="#72e0ba"/><path d="M142 70v18" stroke="#72e0ba" stroke-dasharray="3 3"/></svg>'
    },
    motor: {
      number: "04 / AKTIVIZIMI",
      title: "Motorët elektrikë",
      accent: "#ff91a9",
      summary: "Motorët elektrikë gjenden në robotë, pompa, vegla dhe automjete. Rryma në mbështjellje krijon fushë magnetike; ndërveprimi i saj me magnetët prodhon moment rrotullues.",
      explanation: "Energjia elektrike shndërrohet në energji mekanike dhe një pjesë shpërndahet si nxehtësi. Rryma varet nga tensioni dhe rezistenca, por një motor real ndryshon sjellje edhe sipas shpejtësisë, ngarkesës dhe forcës kundër-elektromotore.",
      principles: ["Rryma elektrike", "Fusha magnetike", "Momenti rrotullues", "Ruajtja e energjisë"],
      formula: "I = V / R  ·  P = VI",
      sliderLabel: "Tensioni i furnizimit",
      min: 3,
      max: 24,
      step: 1,
      value: 12,
      unit: "V",
      note: "Për ilustrim përdoret ngarkesë rezistive 6 Ω. Rryma e një motori real nuk është konstante dhe ndikohet nga shpejtësia e ngarkesa.",
      calculate: (voltage) => {
        const current = voltage / 6;
        const power = voltage * current;
        return {
          primary: `${format(current, 2)} A`,
          secondary: `Rryma në modelin 6 Ω · fuqia elektrike: ${format(power, 1)} W`,
          meter: current / 4 * 100
        };
      },
      svg: '<svg viewBox="0 0 360 200"><circle cx="174" cy="99" r="65" fill="#101c31" stroke="currentColor" stroke-width="3"/><path d="M122 99a52 52 0 0 1 104 0m-104 0a52 52 0 0 0 104 0" fill="none" stroke="#aab7ff" stroke-width="2" stroke-dasharray="5 6"/><path d="M132 57c20 13 20 71 0 84m84-84c-20 13-20 71 0 84" fill="none" stroke="#ff91a9" stroke-width="6"/><rect x="163" y="78" width="23" height="43" rx="4" fill="#ffc46b" stroke="#fff1d2" stroke-width="2" transform="rotate(32 174 99)"/><path d="M175 98l95-44m-95 45 95 44" stroke="#5de0f7" stroke-width="2" opacity=".8"/><path d="M267 49l8 3-7 5m-1 87 8 3-7 5" fill="none" stroke="#5de0f7" stroke-width="2"/><text x="17" y="32" fill="#ffb5c5" font-size="12" font-family="monospace">B</text><text x="296" y="99" fill="#b7f2ff" font-size="12" font-family="monospace">F = BIL</text><circle cx="174" cy="99" r="5" fill="#fff"/></svg>'
    },
    sensor: {
      number: "05 / PERCEPTIMI",
      title: "Sensorët inteligjentë",
      accent: "#72e0ba",
      summary: "Sensorët i japin robotit të dhëna për mjedisin: largësi, dritë, temperaturë apo shtypje. Kontrolluesi kthen një ndryshim fizik në sinjal elektrik që mund të matet dhe përdoret.",
      explanation: "Në këtë demonstrim, sensori mat largësinë me kohën e udhëtimit të valës zanore. Impulsi kthehet pasi reflektohet nga objekti, ndaj largësia është gjysma e rrugës së përgjithshme të përshkuar.",
      principles: ["Valët zanore", "Frekuenca", "Koha e udhëtimit", "Shpejtësia e zërit"],
      formula: "d = v × t / 2",
      sliderLabel: "Largësia deri te objekti",
      min: 10,
      max: 400,
      step: 10,
      value: 120,
      unit: "cm",
      note: "Model ultrasonik me shpejtësi zëri 343 m/s në 20°C. Temperatura, këndi dhe materiali i objektit ndikojnë në matjen reale.",
      calculate: (cm) => {
        const distance = cm / 100;
        const echoMs = 2 * distance / 343 * 1000;
        return {
          primary: `${format(echoMs, 2)} ms`,
          secondary: `Koha e jehonës vajtje-ardhje · largësia: ${format(distance, 2)} m`,
          meter: cm / 400 * 100
        };
      },
      svg: '<svg viewBox="0 0 360 200"><rect x="33" y="77" width="47" height="43" rx="5" fill="#123d3b" stroke="currentColor" stroke-width="2"/><circle cx="48" cy="98" r="9" fill="#071b20" stroke="#baf7dd" stroke-width="2"/><circle cx="66" cy="98" r="9" fill="#071b20" stroke="#baf7dd" stroke-width="2"/><path d="M92 68c35 15 35 45 0 60m16-75c52 24 52 67 0 91m21-105c71 34 71 87 0 120" fill="none" stroke="currentColor" stroke-width="2" opacity=".72"/><path d="M298 48v103m17-103v103m-34 0h51" stroke="#ffc46b" stroke-width="5"/><path d="M82 153h220" stroke="#477c76" stroke-dasharray="4 6"/><path d="M91 166l7-5v10zm195 0-7-5v10z" fill="#baf7dd"/><text x="164" y="185" fill="#baf7dd" font-size="12" font-family="monospace">d = vt/2</text><circle cx="179" cy="98" r="5" fill="#fff" style="animation: sensor-pulse 2.2s ease-in-out infinite"/></svg>'
    },
    factory: {
      number: "06 / INTEGRIMI",
      title: "Prodhimi i automatizuar",
      accent: "#7ebdff",
      summary: "Në një fabrikë, robotët, rripat transportues dhe stacionet e kontrollit punojnë si një sistem i vetëm. Sensorët raportojnë gjendjen, ndërsa kontrolluesit sinkronizojnë kohën dhe lëvizjet.",
      explanation: "Kur produktet kalojnë në intervale të rregullta, ritmi i linjës lidhet me shpejtësinë e rripit. Sensori duhet të dallojë secilin produkt në kohë, që procesi pasues të kryhet në çastin e duhur.",
      principles: ["Kontrolli me reagim kthyes", "Shpejtësia", "Frekuenca", "Sinkronizimi"],
      formula: "v = f × Δx  ·  f = N / 60",
      sliderLabel: "Ritmi i prodhimit",
      min: 10,
      max: 120,
      step: 5,
      value: 40,
      unit: "copë/min",
      note: "Model me hapësirë të pandryshueshme 0.5 m mes produkteve. Sistemet reale përfshijnë përshpejtim, ndalesa dhe faza të ndryshme pune.",
      calculate: (rate) => {
        const frequency = rate / 60;
        const beltSpeed = frequency * 0.5;
        return {
          primary: `${format(beltSpeed, 2)} m/s`,
          secondary: `Shpejtësia e rripit · sensori zbulon ${format(frequency, 2)} produkte/s`,
          meter: rate / 120 * 100
        };
      },
      svg: '<svg viewBox="0 0 360 200"><path d="M30 147h300" stroke="currentColor" stroke-width="4"/><path d="M30 147a16 16 0 0 1 0-32m300 32a16 16 0 0 0 0-32" fill="none" stroke="currentColor" stroke-width="4"/><rect x="67" y="96" width="36" height="38" fill="#143a57" stroke="#c6e4ff" stroke-width="2"/><rect x="147" y="96" width="36" height="38" fill="#193e5d" stroke="#c6e4ff" stroke-width="2"/><rect x="227" y="96" width="36" height="38" fill="#244863" stroke="#c6e4ff" stroke-width="2"/><path d="M185 40h54v20h-54z" fill="#183855" stroke="#7ebdff" stroke-width="2"/><path d="M212 60v28m-8 0h16" stroke="#7ebdff" stroke-width="2"/><path d="M104 162h40m-7-6 7 6-7 6m62-6h40m-7-6 7 6-7 6" fill="none" stroke="#b6dcff" stroke-width="2"/><text x="193" y="33" fill="#b6dcff" font-size="10" font-family="monospace">SENSORI</text><circle cx="212" cy="90" r="4" fill="#fff"/></svg>'
    }
  };
  const applicationModal = $("#application-modal");
  const applicationPanel = $(".application-modal-panel");
  const applicationSlider = $("#application-slider");
  let lastApplicationTrigger = null;

  function updateApplicationSimulation(config) {
    const value = Number(applicationSlider.value);
    const result = config.calculate(value);
    $("#application-slider-value").textContent = `${format(value, config.step < 1 ? 1 : 0)} ${config.unit}`;
    $("#application-result-primary").textContent = result.primary;
    $("#application-result-secondary").textContent = result.secondary;
    $("#application-result-meter").style.width = `${Math.max(3, Math.min(100, result.meter))}%`;
  }

  function closeApplicationModal() {
    if (applicationModal.hidden) return;
    applicationModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastApplicationTrigger) lastApplicationTrigger.focus();
  }

  $$("[data-open-app]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const config = applicationData[trigger.dataset.openApp];
      if (!config) return;
      lastApplicationTrigger = trigger;
      const card = trigger.closest(".application-card");
      const image = card.querySelector("img");
      applicationPanel.style.setProperty("--app-accent", config.accent);
      $("#application-modal-kicker").textContent = config.number;
      $("#application-modal-title").textContent = config.title;
      $("#application-modal-summary").textContent = config.summary;
      $("#application-modal-explanation").textContent = config.explanation;
      $("#application-modal-formula").textContent = config.formula;
      $("#application-modal-image").src = image.currentSrc || image.src;
      $("#application-modal-image").alt = image.alt;
      $("#application-visual-label").textContent = `MODEL / ${config.number}`;
      $("#application-diagram").innerHTML = config.svg;
      const principles = $("#application-modal-principles");
      principles.replaceChildren(...config.principles.map((principle) => {
        const chip = document.createElement("span");
        chip.textContent = principle;
        return chip;
      }));
      $("#application-slider-label").textContent = config.sliderLabel;
      applicationSlider.min = String(config.min);
      applicationSlider.max = String(config.max);
      applicationSlider.step = String(config.step);
      applicationSlider.value = String(config.value);
      $("#application-simulator-note").textContent = config.note;
      updateApplicationSimulation(config);
      applicationSlider.oninput = () => updateApplicationSimulation(config);
      applicationModal.hidden = false;
      document.body.classList.add("modal-open");
      applicationPanel.focus();
    });
  });

  $(".application-modal-close").addEventListener("click", closeApplicationModal);
  applicationModal.addEventListener("click", (event) => {
    if (event.target === applicationModal) closeApplicationModal();
  });
  applicationPanel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeApplicationModal();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [applicationPanel, ...Array.from(applicationPanel.querySelectorAll("button, input, [tabindex]:not([tabindex='-1'])"))]
      .filter((element) => !element.disabled);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const assemblyParts = $$(".part-card");
  const assemblySlots = $$(".assembly-slot");
  const installedParts = new Set();
  const partExplanations = {
    chassis: "Shasia mban masën e robotit dhe shpërndan ngarkesën. Sipas ligjit të dytë të Njutonit, për të njëjtin përshpejtim, një masë më e madhe kërkon forcë më të madhe: F = ma.",
    wheels: "Motorët krijojnë moment rrotullues nga forcat elektromagnetike. Fërkimi mes rrotave dhe dyshemesë e shndërron rrotullimin në forcë shtytëse përpara.",
    battery: "Bateria furnizon qarkun me diferencë potenciali. Sipas ligjit të Ohmit, tensioni, rryma dhe rezistenca lidhen me V = IR.",
    controller: "Kontrolluesi lexon sinjalin e sensorit dhe komandon motorët. Ky është kontroll me reagim kthyes: matje, krahasim me objektivin dhe korrigjim.",
    sensor: "Sensori dërgon valë zanore dhe mat kohën e jehonës. Largësia llogaritet me d = vt/2, sepse impulsi udhëton deri te pengesa dhe kthehet."
  };
  let selectedPart = null;
  const assemblyHint = $("#assembly-hint");

  function selectAssemblyPart(partId) {
    if (installedParts.has(partId)) {
      selectedPart = null;
      assemblyParts.forEach((part) => {
        part.classList.remove("selected");
        part.setAttribute("aria-pressed", "false");
      });
      assemblyHint.textContent = "Kjo pjesë është montuar tashmë. Zgjidh një pjesë tjetër.";
      return;
    }
    selectedPart = partId;
    assemblyParts.forEach((part) => {
      const selected = part.dataset.part === partId;
      part.classList.toggle("selected", selected);
      part.setAttribute("aria-pressed", String(selected));
    });
    assemblyHint.textContent = `Ke zgjedhur: ${$(`[data-part="${partId}"] b`).textContent}. Tani kliko folenë përkatëse te roboti.`;
    $("#assembly-explanation").textContent = partExplanations[partId];
  }

  function installAssemblyPart(slot) {
    const partId = slot.dataset.slot;
    if (installedParts.has(partId)) {
      assemblyHint.textContent = "Kjo pjesë është montuar tashmë. Zgjidh një pjesë tjetër.";
      return;
    }
    if (!selectedPart) {
      assemblyHint.textContent = "Së pari zgjidh një pjesë nga lista në të majtë.";
      return;
    }
    if (selectedPart !== partId) {
      assemblyHint.textContent = "Kjo pjesë nuk përshtatet në këtë fole. Zgjidh folenë me të njëjtin emër.";
      slot.classList.add("slot-error");
      window.setTimeout(() => slot.classList.remove("slot-error"), 500);
      return;
    }
    installedParts.add(partId);
    slot.classList.add("installed");
    slot.querySelector("i").textContent = "✓";
    slot.setAttribute("aria-pressed", "true");
    $(`[data-built-part="${partId}"]`).classList.add("installed");
    const partCard = $(`[data-part="${partId}"]`);
    partCard.classList.add("installed");
    partCard.classList.remove("selected");
    partCard.setAttribute("aria-pressed", "false");
    partCard.querySelector(".part-check").textContent = "✓";
    selectedPart = null;
    assemblyParts.forEach((part) => part.classList.remove("selected"));
    $("#assembly-progress").textContent = `${installedParts.size} nga 5 të montuara`;
    $("#build-status").textContent = installedParts.size === 5 ? "GATI PËR PROVË" : "PIESA U MONTUA";
    assemblyHint.textContent = installedParts.size === 5
      ? "Montimi përfundoi! Provo robotin dhe shih si sensori e ndihmon të shmangë pengesat."
      : "Shkëlqyeshëm! Zgjidh pjesën tjetër për të vazhduar montimin.";
    $("#assembly-explanation").textContent = partExplanations[partId];
    if (installedParts.size === 5) {
      $("#robot-test").hidden = false;
      $("#robot-test").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  assemblyParts.forEach((part) => {
    part.addEventListener("click", () => selectAssemblyPart(part.dataset.part));
  });
  assemblySlots.forEach((slot) => {
    slot.addEventListener("click", () => installAssemblyPart(slot));
  });

  function resetAssembly() {
    installedParts.clear();
    selectedPart = null;
    robotRunning = false;
    assemblyParts.forEach((part) => {
      part.classList.remove("selected", "installed");
      part.setAttribute("aria-pressed", "false");
      part.querySelector(".part-check").textContent = "＋";
    });
    assemblySlots.forEach((slot) => {
      slot.classList.remove("installed", "slot-error");
      slot.setAttribute("aria-pressed", "false");
      slot.querySelector("i").textContent = "+";
    });
    $$("[data-built-part]").forEach((part) => part.classList.remove("installed"));
    $("#assembly-progress").textContent = "0 nga 5 të montuara";
    $("#build-status").textContent = "NË PRITJE TË PJESËVE";
    $("#assembly-hint").textContent = "Zgjidh një pjesë nga lista, pastaj kliko folenë përkatëse te roboti.";
    $("#assembly-explanation").textContent = "Zgjidh pjesën e parë për të parë rolin e saj fizik në robot.";
    $("#robot-test").hidden = true;
    $("#build-robot").classList.remove("is-driving", "is-stopped");
    $("#robot-run").innerHTML = 'Nise robotin <span>▶</span>';
    $("#robot-response").textContent = "Montimi gati. Nise robotin për të provuar lëvizjen dhe shmangien e pengesave.";
    $("#robot-speed").textContent = "0.00 m/s";
    $("#robot-force").textContent = "0.00 N";
  }
  $("#assembly-reset").addEventListener("click", resetAssembly);

  const obstacleInput = $("#obstacle-distance");
  let robotRunning = false;
  function updateRobotTest() {
    const distance = Number(obstacleInput.value) / 100;
    $("#obstacle-distance-label").textContent = `${format(distance, 2)} m`;
    const robot = $("#build-robot");
    if (!robotRunning) return;
    if (distance <= 0.35) {
      robot.classList.remove("is-driving");
      robot.classList.add("is-stopped");
      $("#robot-speed").textContent = "0.00 m/s";
      $("#robot-force").textContent = "0.00 N";
      $("#robot-response").textContent = `Sensori dalloi pengesën në ${format(distance, 2)} m. Kontrolluesi ndaloi motorët para përplasjes.`;
      $("#build-status").textContent = "PENGESË — U NDAL";
    } else {
      robot.classList.add("is-driving");
      robot.classList.remove("is-stopped");
      $("#robot-speed").textContent = "0.35 m/s";
      $("#robot-force").textContent = "0.30 N";
      $("#robot-response").textContent = `Rruga është e lirë (${format(distance, 2)} m). Motori ushtron forcë shtytëse 0.30 N për ta përshpejtuar robotin.`;
      $("#build-status").textContent = "NË LËVIZJE";
    }
  }
  obstacleInput.addEventListener("input", updateRobotTest);
  $("#robot-run").addEventListener("click", () => {
    robotRunning = !robotRunning;
    $("#robot-run").innerHTML = robotRunning ? 'Ndalo robotin <span>■</span>' : 'Nise robotin <span>▶</span>';
    if (robotRunning) {
      updateRobotTest();
    } else {
      $("#build-robot").classList.remove("is-driving", "is-stopped");
      $("#build-status").textContent = "GATI PËR PROVË";
      $("#robot-speed").textContent = "0.00 m/s";
      $("#robot-force").textContent = "0.00 N";
      $("#robot-response").textContent = "Roboti u ndal nga përdoruesi. Rregullo largësinë e pengesës dhe nise përsëri.";
    }
  });

  const glossaryInput = $("#glossary-input");
  const glossaryCards = Array.from($$(".glossary-card"));
  function normalizeSearchText(value) {
    return value.toLocaleLowerCase("sq").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function filterGlossary() {
    const query = normalizeSearchText(glossaryInput.value.trim());
    const matches = glossaryCards.filter((card) => {
      const searchableText = normalizeSearchText(`${card.dataset.search} ${card.textContent}`);
      const visible = searchableText.includes(query);
      card.hidden = !visible;
      return visible;
    });
    $("#glossary-count").textContent = `${matches.length} ${matches.length === 1 ? "term" : "terma"}`;
    $("#glossary-empty").hidden = matches.length > 0;
  }
  glossaryInput.addEventListener("input", filterGlossary);

  const questions = [
    {
      prompt: "Një krah robotik dyfishon masën. Me të njëjtën forcë rezultante, çfarë ndodh me përshpejtimin?",
      answers: ["Dyfishohet", "Përgjysmohet", "Mbetet i njëjtë", "Bëhet zero"],
      correct: 1,
      explanation: "Ligji i dytë i Njutonit jep a = F / m. Dyfishimi i masës, kur forca mbetet konstante, e përgjysmon përshpejtimin."
    },
    {
      prompt: "Një burim 12 V lidhet me një rezistencë 6 Ω. Sa rrymë kalon?",
      answers: ["0.5 A", "2 A", "6 A", "72 A"],
      correct: 1,
      explanation: "Ligji i Ohmit jep I = V / R = 12 / 6 = 2 A."
    },
    {
      prompt: "Sensori ultrasonik merr jehonën 10 ms pasi dërgon impulsin. Sa larg është objekti afërsisht? (v = 343 m/s)",
      answers: ["0.17 m", "1.72 m", "3.43 m", "34.3 m"],
      correct: 1,
      explanation: "Impulsi shkon deri te objekti dhe kthehet, prandaj d = vt / 2 = 343 × 0.010 / 2 ≈ 1.72 m."
    },
    {
      prompt: "Çfarë i mundëson enkoderi i pozicionit sistemit të kontrollit të robotit?",
      answers: ["Mat pozicionin real të nyjes dhe jep reagim kthyes", "Rrit drejtpërdrejt çiftin e motorit", "Ftoh mbështjelljet e motorit", "Zëvendëson drejtuesin e motorit"],
      correct: 0,
      explanation: "Enkoderi mat pozicionin real. Kontrolluesi e krahason matjen me objektivin dhe rregullon aktivizuesin."
    },
    {
      prompt: "Një mbështjellje motori nxehet. Çfarë ndodh zakonisht me rezistencën e telit të bakrit?",
      answers: ["Zvogëlohet deri në zero", "Mbetet krejtësisht konstante", "Rritet", "Shndërrohet në tension"],
      correct: 2,
      explanation: "Bakri ka koeficient pozitiv të temperaturës: kur rritet temperatura, zakonisht rritet edhe rezistenca elektrike."
    }
  ];
  const bestScoreKey = "physics-mechatronics-best-quiz-score";
  let bestScore = 0;
  const storageNote = $("#quiz-storage-note");
  function reportStorageError(error) {
    if (error && (error.name === "SecurityError" || error.name === "QuotaExceededError")) {
      storageNote.textContent = "Ruajtja nuk lejohet nga shfletuesi; rezultati ruhet vetëm gjatë kësaj vizite.";
      return;
    }
    throw error;
  }
  try {
    const savedScore = Number(localStorage.getItem(bestScoreKey));
    if (Number.isInteger(savedScore) && savedScore >= 0 && savedScore <= questions.length) {
      bestScore = savedScore;
    }
  } catch (error) {
    reportStorageError(error);
  }
  function updateBestScore() {
    $("#quiz-best-score").textContent = `${bestScore} / ${questions.length}`;
  }
  updateBestScore();
  let questionIndex = 0;
  let score = 0;
  let selectedAnswer = null;
  let answered = false;
  let questionText = $("#question-text");
  let options = $("#quiz-options");
  let nextButton = $("#quiz-next");

  function renderQuestion() {
    questionText = $("#question-text");
    options = $("#quiz-options");
    nextButton = $("#quiz-next");
    const question = questions[questionIndex];
    answered = false;
    selectedAnswer = null;
    $("#question-count").textContent = `PYETJA ${String(questionIndex + 1).padStart(2, "0")} / ${String(questions.length).padStart(2, "0")}`;
    questionText.textContent = question.prompt;
    $("#quiz-feedback").hidden = true;
    $("#quiz-feedback").textContent = "";
    nextButton.disabled = true;
    nextButton.textContent = "Kontrollo përgjigjen";
    const arrow = document.createElement("span");
    arrow.textContent = "→";
    nextButton.append(arrow);
    options.replaceChildren();
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.textContent = answer;
      button.addEventListener("click", () => {
        if (answered) return;
        selectedAnswer = index;
        options.querySelectorAll(".quiz-option").forEach((option) => option.classList.remove("selected"));
        button.classList.add("selected");
        nextButton.disabled = false;
      });
      options.append(button);
    });
    $("#quiz-score").innerHTML = `${score} <small>/ ${questionIndex}</small>`;
    $("#quiz-progress").style.width = `${questionIndex / questions.length * 100}%`;
  }
  function finishQuiz() {
    if (score > bestScore) {
      bestScore = score;
      try {
        localStorage.setItem(bestScoreKey, String(bestScore));
      } catch (error) {
        reportStorageError(error);
      }
      updateBestScore();
    }
    const card = $("#quiz-card");
    card.innerHTML = `<div class="quiz-complete"><span class="quiz-difficulty">PROVA PËRFUNDUOI</span><strong>${score} / ${questions.length}</strong><p>${score === questions.length ? "Punë e shkëlqyer! I zotëron mirë bazat e fizikës." : score >= 3 ? "Punë e mirë! Rishiko shpjegimet për të forcuar intuitën inxhinierike." : "Vazhdo të eksplorosh. Shpjegimet janë një përsëritje e dobishme."}</p><button class="button button-primary" id="quiz-again" type="button">Provo përsëri <span>↻</span></button></div>`;
    $("#quiz-score").innerHTML = `${score} <small>/ ${questions.length}</small>`;
    $("#quiz-progress").style.width = "100%";
    $("#quiz-again").addEventListener("click", resetQuiz);
  }
  function handleNext() {
    if (selectedAnswer === null) return;
    const question = questions[questionIndex];
    if (!answered) {
      answered = true;
      const quizOptions = options.querySelectorAll(".quiz-option");
      quizOptions.forEach((option, index) => {
        option.disabled = true;
        if (index === question.correct) option.classList.add("correct");
        if (index === selectedAnswer && selectedAnswer !== question.correct) option.classList.add("incorrect");
      });
      const correct = selectedAnswer === question.correct;
      if (correct) score++;
      const feedback = $("#quiz-feedback");
      feedback.innerHTML = `<strong>${correct ? "Saktë." : "Jo tamam."}</strong> ${question.explanation}`;
      feedback.hidden = false;
      $("#quiz-score").innerHTML = `${score} <small>/ ${questionIndex + 1}</small>`;
      $("#quiz-progress").style.width = `${(questionIndex + 1) / questions.length * 100}%`;
      nextButton.replaceChildren(document.createTextNode(questionIndex === questions.length - 1 ? "Shih rezultatin" : "Pyetja tjetër"), Object.assign(document.createElement("span"), { textContent: "→" }));
    } else {
      questionIndex++;
      if (questionIndex >= questions.length) finishQuiz();
      else renderQuestion();
    }
  }
  function bindNextButton() {
    nextButton = $("#quiz-next");
    nextButton.addEventListener("click", handleNext);
  }
  function resetQuiz() {
    questionIndex = 0;
    score = 0;
    $("#quiz-card").innerHTML = `<div class="quiz-topline"><span id="question-count"></span><span class="quiz-difficulty">PROVË PRAKTIKE</span></div><h3 id="question-text"></h3><div class="quiz-options" id="quiz-options"></div><div class="quiz-feedback" id="quiz-feedback" hidden></div><button class="button button-primary quiz-next" id="quiz-next" type="button" disabled>Kontrollo përgjigjen <span>→</span></button>`;
    bindNextButton();
    renderQuestion();
  }
  $("#quiz-reset").addEventListener("click", resetQuiz);
  bindNextButton();
  renderQuestion();

  window.addEventListener("load", () => {
    if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
      window.MathJax.typesetPromise().catch((error) => console.error("Formula rendering failed:", error));
    }
  });
})();
