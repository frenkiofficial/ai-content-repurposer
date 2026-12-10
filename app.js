// Built by @frenkiofficial — https://github.com/frenkiofficial
const R = { el: id => document.getElementById(id) };
let R_outputs = {};
let R_active = 'thread';

const R_sentences = text => (text.match(/[^.!?]+[.!?]+/g) || [text]).map(s => s.trim()).filter(Boolean);
const R_words = text => text.split(/\s+/).filter(Boolean).length;
const R_hashtags = title => '#' + title.replace(/[^a-zA-Z ]/g, '').split(/\s+/).filter(w => w.length > 3).slice(0, 3)
  .map(w => w[0].toUpperCase() + w.slice(1)).join(' #');

function R_build() {
  const title = R.el('title').value.trim() || 'Untitled post';
  const text = R.el('source').value.trim();
  const tone = R.el('tone').value;
  const cta = R.el('cta').value.trim();
  const s = R_sentences(text);
  const hook = { Friendly: 'Here is something we learned the friendly way:', Professional: 'A practical lesson worth sharing:', Bold: 'Stop guessing. Here is what actually works:' }[tone];

  const threadParts = [hook + ' ' + title + ' 🧵', ...s.slice(0, 5), cta].filter(Boolean);
  R_outputs = {
    thread: threadParts.map((p, i) => `${i + 1}/${threadParts.length} ${p}`).join('\n\n'),
    linkedin: `${hook}\n\n${title}\n\n${s.join(' ')}\n\n${cta}\n\n${R_hashtags(title)} #SmallBusiness`,
    instagram: `${title} ✨\n\n${s.slice(0, 3).join(' ')}\n\n${cta}\n\n${R_hashtags(title)} #ShopSmall #SmallBusinessTips`,
    newsletter: `Subject: ${title}\n\nHi there,\n\n${s.slice(0, 4).join(' ')}\n\n${cta}\n\n— Thanks for reading`
  };
  R.el('srcWords').textContent = R_words(text);
  R.el('srcSentences').textContent = s.length;
  R.el('saved').textContent = Object.values(R_outputs).reduce((a, o) => a + R_words(o), 0);
  R_show(R_active);
}

function R_show(key) {
  R_active = key;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.key === key));
  R.el('preview').textContent = R_outputs[key] || '';
  R.el('copyNote').textContent = '';
}

[['thread', 'X thread'], ['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['newsletter', 'Newsletter']].forEach(([key, label]) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = label; b.dataset.key = key;
  b.addEventListener('click', () => R_show(key));
  R.el('tabs').appendChild(b);
});
REPURPOSE_DATA.tones.forEach(t => {
  const o = document.createElement('option'); o.value = t; o.textContent = t;
  R.el('tone').appendChild(o);
});
REPURPOSE_DATA.samples.forEach(sample => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = sample.label;
  b.addEventListener('click', () => { R.el('title').value = sample.title; R.el('source').value = sample.text; R_build(); });
  R.el('samples').appendChild(b);
});
document.querySelectorAll('input,textarea,select').forEach(el => el.addEventListener('input', R_build));
R.el('copyBtn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(R_outputs[R_active]); R.el('copyNote').textContent = 'Copied — ready to paste and post.'; }
  catch (e) { R.el('copyNote').textContent = 'Copy blocked by the browser — select the preview text manually.'; }
});
R.el('title').value = REPURPOSE_DATA.samples[0].title;
R.el('source').value = REPURPOSE_DATA.samples[0].text;
R_build();
