import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const calculator = require('../calculadora.js');
const closeTo = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('ROI: reproduce el ejemplo y sus totales mensual/anual', () => {
  const result = calculator.calculate(calculator.DEFAULTS);
  closeTo(result.commissions, 900);
  closeTo(result.noShows, 192);
  closeTo(result.time, 467.64);
  closeTo(result.tools, -30);
  closeTo(result.net, 1529.64);
  closeTo(result.net * 12, 18355.68);
  assert.equal(result.reduction, 30);
});

test('ROI: limita la reducción al intervalo 20–50 %', () => {
  assert.equal(calculator.calculate({ noShowReduction: 0 }).reduction, 20);
  assert.equal(calculator.calculate({ noShowReduction: 99 }).reduction, 50);
  assert.equal(calculator.calculate({ noShowReduction: -10 }).reduction, 20);
});

test('ROI: admite ceros, rechaza negativos y permite impacto neto negativo', () => {
  const zero = calculator.calculate({ marketplaceCovers: 0, commissionPerCover: 0, averageTicket: 0, noShows: 0, noShowReduction: 20, weeklyHours: 0, hourlyCost: 0, toolsCost: 0, saasFee: 0 });
  assert.deepEqual([zero.commissions, zero.noShows, zero.time, zero.tools, zero.net], [0, 0, 0, 0, 0]);
  const negative = calculator.calculate({ marketplaceCovers: 0, noShows: 0, weeklyHours: 0, toolsCost: 0, saasFee: 100 });
  assert.equal(negative.net, -100);
  assert.equal(calculator.calculate({ marketplaceCovers: -1 }).commissions, 900);
  assert.equal(calculator.calculate({ marketplaceCovers: 'no-numero' }).commissions, 900);
});

test('Identidad legal: placeholders únicos y borrador visible', () => {
  const source = read('legal-config.js');
  for (const key of ['BRAND_NAME', 'DOMAIN', 'LEGAL_ENTITY', 'TAX_ID', 'ADDRESS', 'EMAIL', 'PHONE', 'CITY_COURTS', 'LIABILITY_MONTHS']) {
    assert.match(source, new RegExp(`${key}:`));
  }
  assert.match(source, /IS_DRAFT:\s*true/);
  assert.doesNotMatch(source, /(?:sk|rk)_(?:live|test)_/);
});

const pages = ['aviso-legal.html', 'condiciones.html', 'privacidad.html', 'cookies.html'];

test('Páginas legales: estructura, navegación, hidratación y CMP comunes', () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<html lang="es">/);
    assert.match(html, /<meta name="viewport"/);
    assert.match(html, /<h1 class="legal-title">/);
    assert.match(html, /data-draft-notice/);
    assert.match(html, /aria-current="page"/);
    assert.match(html, /openCookieSettings\(\)/);
    for (const script of ['legal-config.js', 'legal-pages.js', 'cookies-consent.js']) assert.match(html, new RegExp(`src="${script}"`));
    for (const target of [...pages, 'calculadora.html']) assert.match(html, new RegExp(`href="${target}"`));
  }
});

test('Contratos: conservan los textos jurídicos y operativos obligatorios', () => {
  const legal = read('aviso-legal.html');
  const terms = read('condiciones.html');
  const privacy = read('privacidad.html');
  const cookies = read('cookies.html');
  const snippets = read('legal-snippets.js');
  for (const text of ['Ley 34/2002', 'Propiedad intelectual', 'Licencias de terceros']) assert.ok(legal.includes(text));
  for (const text of ['SaaS', 'B2B', 'Red.es', 'AuthCode', 'no es reembolsable', 'multi-tenant', 'SSL', 'buzones', 'TPV', 'VeriFactu', 'Connect Accounts v2', 'Alérgenos', 'ley española']) assert.ok(terms.includes(text), text);
  for (const text of ['artículo 28 RGPD', 'artículo 9 RGPD', 'B2B', 'B2C', 'marketing', 'IA', 'Subencargados']) assert.ok(privacy.includes(text), text);
  for (const text of ['Técnicas necesarias', 'Analítica', 'Marketing', 'restaurant.cookie-consent.v1', '[DURACION_VALIDADA]']) assert.ok(cookies.includes(text), text);
  for (const text of ['HUMANO', 'BAJA', 'Ley 1/2025', 'no premarcado', 'DPA']) assert.ok(snippets.includes(text), text);
});

test('Referencias locales: todos los recursos y enlaces internos existen', () => {
  for (const page of [...pages, 'calculadora.html']) {
    const html = read(page);
    for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const target = match[1];
      if (/^(?:https?:|#|mailto:|tel:)/.test(target)) continue;
      assert.ok(existsSync(new URL(`../${target}`, import.meta.url)), `${page}: falta ${target}`);
    }
    assert.doesNotMatch(html, /<script[^>]+src="https?:/i);
  }
});

test('Calculadora: campos editables, mes/año y disclaimer sin promesa comercial', () => {
  const html = read('calculadora.html');
  const css = read('calculadora.css');
  for (const name of Object.keys(calculator.DEFAULTS)) assert.match(html, new RegExp(`name="${name}"`));
  assert.match(html, /type="range" min="20" max="50"/);
  assert.equal((html.match(/data-month/g) || []).length, 5);
  assert.equal((html.match(/data-year/g) || []).length, 5);
  assert.match(html, /4,33 semanas\/mes/);
  assert.match(html, /no constituye promesa ni garantía/);
  assert.match(html, /no representa una tarifa oficial/);
  assert.doesNotMatch(html, /sin comisiones/i);
  assert.doesNotMatch(css, /output\[data-year\]\{display:none\}/);
  assert.match(css, /@media\(max-width:480px\)/);
});

function createCmpHarness(initialStorage = {}) {
  const storage = new Map(Object.entries(initialStorage));
  const events = [];
  const scripts = [];
  let currentRoot = null;
  class Element {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.attributes = [];
      this.dataset = {};
      this.children = [];
      this.parentNode = null;
      this.textContent = '';
      this.checked = false;
      this.disabled = false;
      this.hidden = false;
      this.listeners = {};
      this.controls = null;
    }
    setAttribute(name, value) { this.attributes.push({ name, value: String(value) }); }
    addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); }
    emit(name) { for (const callback of this.listeners[name] || []) callback({ preventDefault() {}, key: name === 'keydown' ? 'Tab' : '' }); }
    focus() { document.activeElement = this; }
    remove() { if (currentRoot === this) currentRoot = null; }
    replaceChild(replacement, original) {
      const index = scripts.indexOf(original);
      if (index >= 0) scripts[index] = replacement;
      replacement.parentNode = this;
    }
    querySelector(selector) { return this.controls?.[selector] || null; }
    querySelectorAll(selector) {
      if (selector.startsWith('button:not')) return [this.controls['[data-cc="reject"]']];
      return Object.values(this.controls || {}).filter((item) => !item.hidden && !item.disabled);
    }
    set innerHTML(value) {
      this._innerHTML = value;
      const make = () => new Element('button');
      this.controls = {
        '.cc-first': make(), '.cc-second': make(),
        '[name="analytics"]': make(), '[name="marketing"]': make(),
        '[data-cc="reject"]': make(), '[data-cc="accept"]': make(),
        '[data-cc="configure"]': make(), '[data-cc="back"]': make()
      };
      this.controls['.cc-second'].hidden = true;
      this.controls['[data-cc="reject"]'].textContent = 'Rechazar todo';
      this.controls['[data-cc="accept"]'].textContent = 'Aceptar todas';
    }
    get innerHTML() { return this._innerHTML; }
  }
  const document = {
    activeElement: null,
    body: { appendChild(root) { currentRoot = root; } },
    createElement: (tag) => new Element(tag),
    querySelectorAll(selector) {
      const category = selector.match(/data-cookie-category="([^"]+)"/)?.[1];
      return scripts.filter((script) => script.attributes.some((attr) => attr.name === 'type' && attr.value === 'text/plain') && script.attributes.some((attr) => attr.name === 'data-cookie-category' && attr.value === category) && !script.dataset.cookieActivated);
    },
    dispatchEvent(event) { events.push(event); },
    contains() { return true; }
  };
  const window = {};
  const context = {
    window, document,
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
    Date, JSON, Boolean, Object, Array
  };
  vm.runInNewContext(read('cookies-consent.js'), context);
  return { window, document, scripts, events, storage, root: () => currentRoot, Element };
}

function optionalScript(harness, category, src) {
  const script = new harness.Element('script');
  script.setAttribute('type', 'text/plain');
  script.setAttribute('data-cookie-category', category);
  script.setAttribute('src', src);
  script.parentNode = new harness.Element('div');
  harness.scripts.push(script);
}

test('CMP: no activa opcionales antes del consentimiento y guarda preferencias granulares', () => {
  const cmp = createCmpHarness();
  optionalScript(cmp, 'analytics', '/analytics.js');
  optionalScript(cmp, 'marketing', '/marketing.js');
  cmp.window.openCookieSettings();
  cmp.root().querySelector('[data-cc="configure"]').emit('click');
  cmp.root().querySelector('[name="analytics"]').checked = true;
  cmp.root().querySelector('.cc-second').emit('submit');
  assert.equal(cmp.window.getCookieConsent().analytics, true);
  assert.equal(cmp.window.getCookieConsent().marketing, false);
  assert.equal(cmp.scripts[0].getAttribute, undefined);
  assert.equal(cmp.scripts[0].attributes.find((attr) => attr.name === 'src').value, '/analytics.js');
  assert.equal(cmp.scripts[0].attributes.some((attr) => attr.name === 'type' && attr.value === 'text/plain'), false);
  assert.equal(cmp.scripts[1].attributes.find((attr) => attr.name === 'type').value, 'text/plain');
  assert.ok(cmp.storage.get('restaurant.cookie-consent.v1'));
  assert.equal(cmp.events.at(-1).type, 'cookieconsentchange');
});

test('CMP: aceptar/rechazar, reapertura y activación diferida de marketing', () => {
  const cmp = createCmpHarness();
  optionalScript(cmp, 'analytics', '/analytics.js');
  optionalScript(cmp, 'marketing', '/marketing.js');
  cmp.root().querySelector('[data-cc="reject"]').emit('click');
  assert.deepEqual([cmp.window.getCookieConsent().analytics, cmp.window.getCookieConsent().marketing], [false, false]);
  assert.equal(cmp.scripts.filter((script) => !script.attributes.some((attr) => attr.name === 'type' && attr.value === 'text/plain')).length, 0);
  cmp.window.openCookieSettings();
  cmp.root().querySelector('[data-cc="accept"]').emit('click');
  assert.deepEqual([cmp.window.getCookieConsent().analytics, cmp.window.getCookieConsent().marketing], [true, true]);
  assert.equal(cmp.scripts.filter((script) => !script.attributes.some((attr) => attr.name === 'type' && attr.value === 'text/plain')).length, 2);
  cmp.window.openCookieSettings();
  assert.equal(cmp.root().querySelector('.cc-second').hidden, false);
});
