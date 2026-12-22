import test from 'node:test';
import assert from 'node:assert/strict';
import { suavizar, transcricaoSuave } from '../site/suavizar.js';

test('kill e palavrão saem disfarçados; palavra parecida fica', () => {
  assert.equal(suavizar('Matei um, tá morto, morri'), 'M4tei um, tá m0rto, m0rri');
  assert.equal(suavizar('CARALHO, PORRA'), 'KRL, PRR');
  assert.equal(suavizar('matemática mortadela'), 'matemática mortadela');
});

test('a transcrição suave não muda a original e é reaproveitada', () => {
  const tr = { linhas: [{ palavras: [{ t: 'matei', ms: 0 }] }] };
  const s = transcricaoSuave(tr);
  assert.equal(s.linhas[0].palavras[0].t, 'm4tei');
  assert.equal(tr.linhas[0].palavras[0].t, 'matei');
  assert.equal(transcricaoSuave(tr), s);
});
