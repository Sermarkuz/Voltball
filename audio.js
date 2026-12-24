// Voltball – synthetic arena sound. Audio starts inside the first user gesture.
(() => {
  'use strict';
  let ctx, master, mix, noise, stands;
  let enabled = true, playing = false, unavailable = false;
  const last = Object.create(null);
  const vary = (amount = .045) => 1 + (Math.random() * 2 - 1) * amount;

  function gain(dest, level) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(dest);
    return node;
  }

  function band(src, frequency, q) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = q;
    src.connect(filter);
    return filter;
  }

  // Sources stop themselves, including the short tail of each percussive sound.
  function voice(src, out, t, length, volume, attack, hold = 0) {
    const envelope = gain(mix, 0);
    out.connect(envelope);
    const v = envelope.gain;
    v.setValueAtTime(0, t);
    v.linearRampToValueAtTime(volume, t + attack);
    if (hold) v.setValueAtTime(volume, t + attack + hold);
    v.exponentialRampToValueAtTime(.00005, t + length);
    src.start(t);
    src.stop(t + length + .01);
  }

  function tone(t, f, end, len, volume, type = 'sine', attack = .004, hold = 0) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + len);
    voice(osc, osc, t, len, volume, attack, hold);
  }

  function air(t, f, end, len, volume, q = 1, attack = .005, hold = 0) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.playbackRate.value = vary(.09);
    const flt = band(src, f, q);
    flt.frequency.setValueAtTime(f, t);
    flt.frequency.exponentialRampToValueAtTime(end, t + len);
    voice(src, flt, t, len, volume, attack, hold);
  }

  // Shaped stereo noise with slowly shifting vocal resonances in the stands.
  function ambience() {
    if (!ctx) return;
    const t = ctx.currentTime;
    if (stands && !(enabled && playing)) {
      stands.volume.gain.setTargetAtTime(0, t, .035);
      for (const node of stands.sources) node.stop(t + .22);
      stands = null;
    } else if (!stands && enabled && playing) {
      const volume = gain(master, 0);
      volume.gain.setTargetAtTime(.065, t, .28);
      const crowd = ctx.createBufferSource();
      crowd.buffer = noise;
      crowd.loop = true;
      crowd.playbackRate.value = .88;
      const sources = [crowd];
      for (const [f, q, amount, rate] of [[310, 1.1, 1.4, .11], [590, 3.1, .9, .19], [1260, 3, .42, .27]]) {
        const flt = band(crowd, f, q);
        flt.connect(gain(volume, amount));
        const lfo = ctx.createOscillator();
        lfo.frequency.value = rate;
        lfo.connect(gain(flt.frequency, f * .13));
        sources.push(lfo);
      }
      sources.forEach(node => node.start(t));
      stands = {volume, sources};
    }
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { unavailable = true; return; }
    ctx = new Audio();
    master = gain(ctx.destination, enabled ? .76 : 0);
    mix = gain(master, 1);
    // A single, damped reflection from the stadium wall.
    const echo = ctx.createDelay(.3);
    echo.delayTime.value = .124;
    mix.connect(echo);
    band(echo, 940, .48).connect(gain(master, .145));

    const silent = ctx.createBufferSource();
    silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    silent.connect(master);
    silent.start(0);

    noise = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 3.31), ctx.sampleRate);
    for (let ch = 0; ch < noise.numberOfChannels; ch++) {
      const samples = noise.getChannelData(ch);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    ambience();
  }

  function unlock() {
    if (unavailable) return;
    try {
      if (!ctx) init();
      if (ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted')) {
        ctx.resume()?.catch(() => {});
      }
    } catch { unavailable = true; }
  }

  function hit(t, power) {
    const p = vary(.12);
    tone(t, 175 * p, 43, .23, .27 * power, 'triangle');
    air(t, 1200 * p, 150, .15, .55 * power, .68);
  }

  function metal(t, f, power) {
    tone(t, f, f * .996, .29, power);
    tone(t, f * 2.71, f * 2.68, .18, power * .46);
    tone(t, f * 4.17, f * 4.14, .12, power * .23);
  }

  function whistle(t, hold) {
    tone(t, 2210, 2370, hold + .12, .044, 'sine', .02, hold);
    tone(t, 2255, 2428, hold + .115, .034, 'sine', .024, hold);
    air(t, 2780, 2500, hold + .12, .11, 3, .024, hold);
  }

  function cheer(t) {
    air(t, 410, 770, 2.65, .60, 2.1, .20, .31);
    air(t + .05, 1050, 1460, 2.4, .29, 2.8, .26, .21);
    air(t + .16, 2520, 1780, 1.78, .14, 1.5, .12, .1);
    tone(t + .30, 1380, 1910, .52, .014, 'sine', .12, .05);
    tone(t + .47, 1870, 1230, .69, .013, 'sine', .1, .12);
  }

  const effects = {
    click(t) {
      tone(t, 950, 620, .063, .095);
      air(t, 3050, 1200, .039, .1);
    },
    select(t) {
      tone(t, 520, 530, .12, .085, 'triangle');
      tone(t + .055, 780, 790, .17, .082, 'triangle');
    },
    count(t) { tone(t, 554, 554, .19, .105, 'sine', .006, .045); },
    start(t) { whistle(t, .215); },
    shoot(t) {
      hit(t, .89);
      metal(t, 815 * vary(), .062);
      air(t, 530, 3800, .31, .48, .85, .045);
    },
    pass(t) {
      hit(t, .42);
      air(t, 1850, 340, .25, .28, 1.5, .025);
    },
    tackle(t) {
      hit(t, 1.1);
      hit(t + .045, .48);
      air(t, 3600, 600, .27, .38, 1.5);
    },
    dash(t) {
      air(t, 280, 2350, .36, .44, 1.25, .09);
      tone(t, 82, 205, .26, .09, 'triangle', .05);
    },
    save(t) {
      hit(t, .88);
      metal(t, 470 * vary(), .075);
      air(t, 540, 755, .86, .19, 2, .14);
    },
    switch(t) { tone(t, 615, 940, .085, .046); },
    post(t) {
      hit(t, .51);
      metal(t, 1255 * vary(), .119);
      tone(t, 518, 513, .53, .072);
    },
    catch(t) { hit(t, .36); metal(t, 710 * vary(), .022); },
    goal(t) {
      hit(t, 1.04);
      cheer(t);
      [196, 293.66, 392].forEach((f, i) => {
        tone(t + i * .052, f * .96, f, .86, .09, 'triangle', .04, .20);
      });
      metal(t + .16, 784, .076);
    },
    win(t) {
      cheer(t);
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        const a = t + i * .115;
        tone(a, f, f, .89, .125, 'triangle', .016, .09);
        tone(a, f / 2, f / 2, .86, .091, 'sine', .015, .07);
      });
    },
    lose(t) {
      [392, 311.13, 261.63].forEach((f, i) => {
        tone(t + i * .165, f, f * .99, .75, .10, 'triangle', .018, .06);
      });
    },
    end(t) { whistle(t, .07); whistle(t + .21, .075); whistle(t + .43, .32); }
  };

  window.SFX = {
    unlock,
    enable(value) {
      enabled = !!value;
      if (!ctx || unavailable) return;
      master.gain.setTargetAtTime(enabled ? .76 : 0, ctx.currentTime, .012);
      ambience();
    },
    arena(value) {
      playing = !!value;
      if (!unavailable) ambience();
    },
    play(name) {
      if (!enabled || unavailable || !ctx || ctx.state !== 'running' ||
          !Object.prototype.hasOwnProperty.call(effects, name)) return;
      const t = ctx.currentTime;
      const cooldown = name === 'catch' ? .14 : name === 'goal' ? .5 : .045;
      if (t - last[name] < cooldown) return;
      last[name] = t;
      effects[name](t);
    }
  };
})();
