import { initialCategories } from './crime-data.js';
import {
  adminEmail,
  authReady,
  cloudEnabled,
  isAdminSignedIn,
  loadRules,
  saveRules,
  signInAdmin,
  signOutAdmin,
  subscribeAuth,
} from './rules-store.js';

let loadError = '';
let categories;

try {
  categories = await loadRules(initialCategories);
} catch (error) {
  loadError = error.message;
  categories = JSON.parse(JSON.stringify(initialCategories));
}

const selected = new Set();
const fmt = (number) => new Intl.NumberFormat('pt-BR').format(number);
const root = document.querySelector('#categories');
let editing = null;

const persist = () => saveRules(categories);
const val = (id) => document.getElementById(id).value.trim();

function fillCategoryFilters() {
  const filter = document.querySelector('#categoryFilter');
  const formCategory = document.querySelector('#crimeCategory');
  const chosen = filter.value;

  filter.replaceChildren(new Option('Todas as categorias', ''));
  formCategory.replaceChildren();
  categories.forEach((category, index) => {
    filter.add(new Option(category.name, category.name));
    formCategory.add(new Option(category.name, String(index)));
  });
  filter.value = categories.some((category) => category.name === chosen) ? chosen : '';
}

function render() {
  fillCategoryFilters();
  root.replaceChildren();
  document.querySelector('#addCrime').classList.toggle('hidden', !isAdminSignedIn());

  const query = document.querySelector('#search').value.trim().toLocaleLowerCase('pt-BR');
  const onlyCategory = document.querySelector('#categoryFilter').value;

  for (const category of categories) {
    if (onlyCategory && category.name !== onlyCategory) continue;

    const crimes = category.crimes.filter((crime) =>
      (crime[0] + ' ' + crime[1]).toLocaleLowerCase('pt-BR').includes(query),
    );
    if (!crimes.length) continue;

    const section = document.createElement('section');
    section.className = 'category';
    const title = document.createElement('h3');
    title.textContent = category.name;
    section.append(title);

    for (const crime of crimes) {
      const [name, description, months, fine, nonBailable, bail] = crime;
      const entry = document.createElement('div');
      entry.className = 'crime-entry';

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'crime' + (selected.has(name) ? ' selected' : '');
      button.setAttribute('aria-pressed', selected.has(name));

      const info = document.createElement('span');
      const crimeName = document.createElement('span');
      const crimeDescription = document.createElement('span');
      const values = document.createElement('span');
      const monthsLabel = document.createElement('span');
      const fineLabel = document.createElement('small');
      const bailLabel = document.createElement('small');

      crimeName.className = 'crime-name';
      crimeName.textContent = name;
      crimeDescription.className = 'crime-desc';
      crimeDescription.textContent = description;
      info.append(crimeName, crimeDescription);

      if (nonBailable) {
        const badge = document.createElement('span');
        badge.className = 'bail-badge';
        badge.textContent = 'INAFIANÇÁVEL';
        info.append(badge);
      }

      values.className = 'crime-values';
      monthsLabel.textContent = `${months} meses`;
      fineLabel.textContent = `R$ ${fmt(fine)}`;
      bailLabel.className = 'bail-value';
      bailLabel.textContent = nonBailable
        ? 'Fiança vedada'
        : bailAmountConfigured(crime)
          ? `Fiança: R$ ${fmt(bail)}`
          : 'Fiança não cadastrada';
      values.append(monthsLabel, fineLabel, bailLabel);
      button.append(info, values);
      button.addEventListener('click', () => {
        selected.has(name) ? selected.delete(name) : selected.add(name);
        render();
        calculate();
      });
      entry.append(button);

      if (isAdminSignedIn()) {
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'edit-crime';
        edit.textContent = 'Editar';
        edit.setAttribute('aria-label', `Editar ${name}`);
        edit.addEventListener('click', () => openEditor(category, crime));
        entry.append(edit);
      }

      section.append(entry);
    }
    root.append(section);
  }
}

function totals() {
  let months = 0;
  let fine = 0;
  let bail = 0;
  let hasNonBailableCrime = false;
  let hasMissingBailAmount = false;

  for (const category of categories) {
    for (const crime of category.crimes) {
      if (!selected.has(crime[0])) continue;
      months += Number(crime[2]);
      fine += Number(crime[3]);
      if (crime[4]) {
        hasNonBailableCrime = true;
      } else if (bailAmountConfigured(crime)) {
        bail += Number(crime[5]);
      } else {
        hasMissingBailAmount = true;
      }
    }
  }

  const reduction = Number(document.querySelector('#reduction').value) / 100;
  return {
    months: Math.floor(months * (1 - reduction)),
    fine: Math.floor(fine * (1 - reduction)),
    bail,
    reduction: reduction * 100,
    hasNonBailableCrime,
    hasMissingBailAmount,
  };
}

function bailAmountConfigured(crime) {
  return crime[5] !== undefined && crime[5] !== null && crime[5] !== ''
    && Number.isFinite(Number(crime[5])) && Number(crime[5]) >= 0;
}

function bailStatusText(result) {
  if (!selected.size) return '—';
  if (result.hasNonBailableCrime) return 'INAFIANÇÁVEL';
  if (result.hasMissingBailAmount) return 'NÃO CADASTRADA';
  return `R$ ${fmt(result.bail)}`;
}

function bailCrimeText(crime) {
  if (crime[4]) return 'FIANÇA VEDADA';
  if (!bailAmountConfigured(crime)) return 'FIANÇA NÃO CADASTRADA';
  return `FIANÇA: R$ ${fmt(crime[5])}`;
}

function calculate() {
  const result = totals();
  const list = document.querySelector('#selectedList');
  const rows = document.querySelector('#selectedRows');

  document.querySelector('#totalMonths').textContent = result.months;
  document.querySelector('#totalFine').textContent = `R$ ${fmt(result.fine)}`;
  document.querySelector('#totalBail').textContent = bailStatusText(result);
  document.querySelector('#crimeCount').textContent = selected.size;
  document.querySelector('#selectedCount').textContent = selected.size;
  rows.replaceChildren();
  list.classList.toggle('hidden', selected.size === 0);

  let index = 0;
  for (const category of categories) {
    for (const crime of category.crimes) {
      if (!selected.has(crime[0])) continue;

      const row = document.createElement('div');
      const label = document.createElement('span');
      const remove = document.createElement('button');
      row.className = 'selected-row';
      label.textContent = `${++index}. ${crime[0]} — ${crime[2]} meses · Multa R$ ${fmt(crime[3])} · ${bailCrimeText(crime)}`;
      remove.type = 'button';
      remove.className = 'remove';
      remove.setAttribute('aria-label', `Remover ${crime[0]}`);
      remove.textContent = '×';
      remove.addEventListener('click', () => {
        selected.delete(crime[0]);
        render();
        calculate();
      });
      row.append(label, remove);
      rows.append(row);
    }
  }

  document.querySelector('#receiptMonths').textContent = result.months;
  document.querySelector('#receiptFine').textContent = `R$ ${fmt(result.fine)}`;
  document.querySelector('#receiptReduction').textContent = `${result.reduction}%`;
  document.querySelector('#receiptBail').textContent = bailStatusText(result);

  const details = [];
  if (val('suspectName') || val('suspectId')) {
    details.push(`SUSPEITO: ${val('suspectName') || '—'}${val('suspectId') ? ' · ID ' + val('suspectId') : ''}`);
  }
  if (val('officerName') || val('officerId')) {
    details.push(`POLICIAL: ${val('officerName') || '—'}${val('officerId') ? ' · ID ' + val('officerId') : ''}`);
  }
  details.push('', 'INFRAÇÕES:');

  let count = 0;
  for (const category of categories) {
    for (const crime of category.crimes) {
      if (selected.has(crime[0])) {
        details.push(`${++count}. ${crime[0]} — ${crime[2]} meses · Multa R$ ${fmt(crime[3])} · ${bailCrimeText(crime)}`);
      }
    }
  }
  if (!count) details.push('Nenhuma infração selecionada.');
  if (selected.size) {
    if (result.hasNonBailableCrime) {
      details.push('', 'FIANÇA TOTAL: VEDADA — há infração inafiançável na ocorrência.');
    } else if (result.hasMissingBailAmount) {
      details.push('', 'FIANÇA TOTAL: VALOR NÃO CADASTRADO — revise a tabela antes de usar.');
    } else {
      details.push('', `FIANÇA TOTAL: R$ ${fmt(result.bail)} — valor separado da multa.`);
    }
  }
  if (val('occurrenceNotes')) details.push('', 'OBSERVAÇÕES:', val('occurrenceNotes'));
  document.querySelector('#receiptDetails').textContent = details.join('\n');
}

function resultText() {
  const result = totals();
  return `REGISTRO DE OCORRÊNCIA\nPENALIDADE: ${result.months} meses de prisão · R$ ${fmt(result.fine)} de multa\nFiança: ${bailStatusText(result)}\nRedução da pena: ${result.reduction}%\n\n${document.querySelector('#receiptDetails').textContent}`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }
}

function openEditor(category, crime) {
  editing = crime ? { category, crime } : null;
  document.querySelector('#dialogTitle').textContent = crime ? 'Editar infração' : 'Adicionar infração';

  if (crime) {
    document.querySelector('#crimeCategory').value = String(categories.indexOf(category));
    document.querySelector('#crimeName').value = crime[0];
    document.querySelector('#crimeDescription').value = crime[1];
    document.querySelector('#crimeMonths').value = crime[2];
    document.querySelector('#crimeFine').value = crime[3];
    document.querySelector('#crimeBail').value = bailAmountConfigured(crime) ? crime[5] : '';
    document.querySelector('#crimeNonBailable').checked = Boolean(crime[4]);
  } else {
    document.querySelector('#crimeForm').reset();
  }
  document.querySelector('#crimeBail').disabled = document.querySelector('#crimeNonBailable').checked;
  document.querySelector('#crimeDialog').showModal();
}

document.querySelector('#crimeForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const category = categories[Number(document.querySelector('#crimeCategory').value)];
  const name = val('crimeName');
  const crime = [
    name,
    val('crimeDescription'),
    Number(val('crimeMonths')),
    Number(val('crimeFine')),
    document.querySelector('#crimeNonBailable').checked,
    document.querySelector('#crimeBail').value === '' ? null : Number(val('crimeBail')),
  ];

  if (!category || !name) return;
  if (category.crimes.some((item) => item[0] === name && (!editing || item !== editing.crime))) {
    alert('Já existe uma infração com esse nome nesta categoria.');
    return;
  }

  if (editing) {
    const oldName = editing.crime[0];
    const index = editing.category.crimes.indexOf(editing.crime);
    editing.category.crimes.splice(index, 1);
    if (oldName !== name && selected.has(oldName)) {
      selected.delete(oldName);
      selected.add(name);
    }
  }
  category.crimes.push(crime);

  try {
    await persist();
    document.querySelector('#crimeDialog').close();
    render();
    calculate();
  } catch (error) {
    alert(`Não foi possível salvar as regras: ${error.message}`);
  }
});

document.querySelector('#search').addEventListener('input', render);
document.querySelector('#categoryFilter').addEventListener('change', render);
document.querySelector('#reduction').addEventListener('change', calculate);
document.querySelector('#addCrime').addEventListener('click', () => openEditor());
document.querySelector('#crimeNonBailable').addEventListener('change', (event) => {
  document.querySelector('#crimeBail').disabled = event.target.checked;
});
document.querySelector('#cancelCrime').addEventListener('click', () => document.querySelector('#crimeDialog').close());
document.querySelector('#print').addEventListener('click', () => window.print());
document.querySelector('#suspectId').closest('.panel').querySelectorAll('input,textarea').forEach((input) => {
  input.addEventListener('input', calculate);
});
document.querySelector('#copy').addEventListener('click', async () => {
  await copyText(resultText());
  const button = document.querySelector('#copy');
  button.textContent = 'Copiado!';
  setTimeout(() => button.textContent = 'Copiar resultado', 1800);
});
document.querySelector('#share').addEventListener('click', async () => {
  await copyText(resultText());
  window.open('https://discord.gg/6PnUk7AW6g', '_blank', 'noopener');
  const button = document.querySelector('#share');
  button.textContent = 'Copiado para colar no Discord';
  setTimeout(() => button.textContent = 'Compartilhar no Discord', 2500);
});
document.querySelector('#clear').addEventListener('click', () => {
  selected.clear();
  ['suspectId', 'suspectName', 'officerId', 'officerName', 'occurrenceNotes'].forEach((id) => {
    document.getElementById(id).value = '';
  });
  document.querySelector('#reduction').value = '0';
  document.querySelector('#search').value = '';
  document.querySelector('#categoryFilter').value = '';
  render();
  calculate();
});

const status = document.querySelector('#storeStatus');
const loginButton = document.querySelector('#adminLogin');
const logoutButton = document.querySelector('#adminLogout');
loginButton.classList.toggle('hidden', !cloudEnabled);
logoutButton.classList.add('hidden');
status.textContent = loadError
  ? `Firebase indisponível: ${loadError}`
  : cloudEnabled
    ? 'Carregando tabela compartilhada…'
    : 'Modo de preparação: as regras ainda não estão conectadas ao Firebase.';

loginButton.addEventListener('click', async () => {
  try {
    await signInAdmin();
  } catch (error) {
    alert(error.message);
  }
});
logoutButton.addEventListener('click', () => signOutAdmin());
document.querySelector('#editorLogout').addEventListener('click', async () => {
  const button = document.querySelector('#editorLogout');
  button.disabled = true;
  try {
    await signOutAdmin();
    document.querySelector('#crimeDialog').close();
  } catch (error) {
    alert(`Não foi possível sair da conta responsável: ${error.message}`);
  } finally {
    button.disabled = false;
  }
});

subscribeAuth(({ isAdmin }) => {
  loginButton.classList.toggle('hidden', !cloudEnabled || isAdmin);
  logoutButton.classList.toggle('hidden', !cloudEnabled || !isAdmin);
  status.textContent = loadError
    ? `Firebase indisponível: ${loadError}`
    : cloudEnabled
      ? `Regras compartilhadas ativas${isAdmin ? ` · edição liberada para ${adminEmail}` : ''}.`
      : 'Modo de preparação: as regras ainda não estão conectadas ao Firebase.';
  render();
});

await authReady;
render();
calculate();
