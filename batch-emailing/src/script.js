import './widget-info.js';

grist.ready({
  columns: [
    {
      name: 'emails',
      title: 'Email Column',
      type: 'Text',
      description: 'Column containing email addresses',
      optional: false
    },
    {
      name: 'content',
      title: 'Content Column',
      type: 'Text',
      description:
        'Column containing default email content. Format: [Subject] Content or just Content. Subject in brackets will be auto-extracted if at the beginning. Content from the first row will be used as template.',
      optional: true
    }
  ],
  requiredAccess: 'full',
  allowSelectBy: true
});

// Language translations
const translations = {
  en: {
    title: 'Batch Email Sender',
    subtitle: 'Configure and send batch emails to multiple recipients',
    recipientsLabel: 'Recipients',
    recipientsWarning:
      '💡 Source view filters are automatically applied to the recipient list.',
    recipientsSelected: 'recipients selected',
    removedRecipientsTitle: 'Removed Recipients',
    subjectLabel: 'Email Subject',
    subjectPlaceholder: 'Enter email subject',
    contentLabel: 'Email Content',
    contentPlaceholder: 'Write your email content here...',
    emailPlaceholder: 'Enter email address',
    addRecipientBtn: 'Add Recipient',
    composeBtn: 'Compose Email',
    mapEmailError: 'Please map the email column first',
    noRecipientsError: 'No recipient emails found',
    noSubjectError: 'Please enter an email subject',
    noContentError: 'Please enter email content or configure a content column',
    invalidEmailError: 'Please enter a valid email address',
    emailExistsError: 'This email is already in the recipients list',
    emailOpened: 'Email composer opened in your default email client',
    configError: 'Please map the email column in widget configuration',
    removedFrom: 'Removed {email} from recipients',
    restoredTo: 'Restored {email} to recipients',
    addedTo: 'Added {email} to recipients',
    manualBadge: 'Manual',
    removeTitle: 'Remove',
    restoreTitle: 'Restore',
    langName: 'English',
    langCode: 'EN'
  },
  fr: {
    title: "Envoi d'emails en lot",
    subtitle: 'Configurez et envoyez des emails à plusieurs destinataires',
    recipientsLabel: 'Destinataires',
    recipientsWarning:
      '💡 Les filtres de la vue source sont automatiquement appliqués à la liste des destinataires.',
    recipientsSelected: 'destinataires sélectionnés',
    removedRecipientsTitle: 'Destinataires supprimés',
    subjectLabel: "Objet de l'email",
    subjectPlaceholder: "Saisissez l'objet de l'email",
    contentLabel: "Contenu de l'email",
    contentPlaceholder: 'Rédigez le contenu de votre email ici...',
    emailPlaceholder: 'Saisissez une adresse email',
    addRecipientBtn: 'Ajouter destinataire',
    composeBtn: "Composer l'email",
    mapEmailError: "Veuillez d'abord mapper la colonne email",
    noRecipientsError: 'Aucune adresse email de destinataire trouvée',
    noSubjectError: "Veuillez saisir un objet d'email",
    noContentError: "Veuillez saisir le contenu de l'email ou configurer une colonne de contenu",
    invalidEmailError: 'Veuillez saisir une adresse email valide',
    emailExistsError: 'Cette adresse email est déjà dans la liste des destinataires',
    emailOpened: "Compositeur d'email ouvert dans votre client email par défaut",
    configError: 'Veuillez mapper la colonne email dans la configuration du widget',
    removedFrom: '{email} supprimé des destinataires',
    restoredTo: '{email} restauré dans les destinataires',
    addedTo: '{email} ajouté aux destinataires',
    manualBadge: 'Manuel',
    removeTitle: 'Supprimer',
    restoreTitle: 'Restaurer',
    langName: 'Français',
    langCode: 'FR'
  }
};

const languageFlags = {
  en: '🇬🇧',
  fr: '🇫🇷'
};

let currentLang = 'fr';
let isDropdownOpen = false;

// Translation helper
function t(key, replacements = {}) {
  let text = translations[currentLang]?.[key] || translations.en?.[key] || key;
  Object.keys(replacements).forEach((placeholder) => {
    text = text.replace(`{${placeholder}}`, replacements[placeholder]);
  });
  return text;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function updateLanguage() {
  // Update header
  const titleEl = document.querySelector('.widget-header h2');
  const subtitleEl = document.querySelector('.widget-header p');
  if (titleEl) titleEl.textContent = t('title');
  if (subtitleEl) subtitleEl.textContent = t('subtitle');

  // Update labels and inputs
  const recipientsLabel = document.querySelector('label[for="recipientsList"]');
  const warningText = document.querySelector('.warning-text i');
  if (recipientsLabel) recipientsLabel.textContent = t('recipientsLabel');
  if (warningText) warningText.textContent = t('recipientsWarning');

  const subjectLabel = document.querySelector('label[for="subject"]');
  if (subjectLabel) subjectLabel.textContent = t('subjectLabel');
  if (subjectInput) subjectInput.placeholder = t('subjectPlaceholder');

  const contentLabel = document.querySelector('label[for="emailContent"]');
  if (contentLabel) contentLabel.textContent = t('contentLabel');
  if (emailContent) emailContent.placeholder = t('contentPlaceholder');

  if (newEmailInput) newEmailInput.placeholder = t('emailPlaceholder');
  if (addEmailBtn) addEmailBtn.textContent = t('addRecipientBtn');
  if (sendEmailBtn) sendEmailBtn.textContent = t('composeBtn');

  // Update lists and language selector
  updateRecipientsDisplay();
  updateRemovedEmailsDisplay();
  updateLanguageSwitcher();
}

function updateLanguageSwitcher() {
  const currentLangElement = document.querySelector('.current-lang');
  if (currentLangElement) {
    currentLangElement.innerHTML = `
            <span>${languageFlags[currentLang]}</span>
            <span class="lang-text">${t('langCode')}</span>
        `;
  }

  const dropdown = document.querySelector('.lang-dropdown');
  if (dropdown) {
    dropdown.innerHTML = '';
    Object.keys(translations).forEach((lang) => {
      if (lang !== currentLang) {
        const option = document.createElement('button');
        option.className = 'lang-option';
        option.innerHTML = `
                    <span>${languageFlags[lang]}</span>
                    <span>${translations[lang].langName}</span>
                `;
        option.addEventListener('click', () => {
          switchLanguage(lang);
          toggleDropdown(false);
        });
        dropdown.appendChild(option);
      }
    });
  }
}

function toggleDropdown(force = null) {
  const dropdown = document.querySelector('.lang-dropdown');
  if (dropdown) {
    isDropdownOpen = force !== null ? force : !isDropdownOpen;
    dropdown.classList.toggle('open', isDropdownOpen);
  }
}

function switchLanguage(lang) {
  currentLang = lang;
  updateLanguage();
  localStorage.setItem('batchEmailLang', lang);
}

function loadLanguagePreference() {
  const saved = localStorage.getItem('batchEmailLang');
  if (saved && translations[saved]) {
    currentLang = saved;
  }
}

// State
let emailList = [];
const removedEmails = new Set();
const manuallyAddedEmails = new Set();
let mappedColumns = null;
let rawRecords = [];
let _currentMappings = {};
let lastSyncFingerprint = '';
let isSyncing = false;

// DOM Elements
let recipientsList,
  recipientsCount,
  removedEmailsList,
  removedListSection,
  subjectInput,
  emailContent,
  newEmailInput,
  addEmailBtn,
  sendEmailBtn,
  statusMessage;

// Convert Grist bulk table { col: [...] } to array of row objects
function toRecords(bulk) {
  if (!bulk || !bulk.id) return [];
  const fields = Object.keys(bulk);
  return bulk.id.map((_, i) => Object.fromEntries(fields.map((f) => [f, bulk[f][i]])));
}

// Check if a cell value matches a Grist filter rule
function matchesFilter(cellVal, filterRule) {
  // Check excluded
  if (filterRule.excluded && Array.isArray(filterRule.excluded)) {
    if (Array.isArray(cellVal)) {
      const items = cellVal.filter((x) => x !== 'L');
      if (items.length > 0) {
        if (items.every((item) => filterRule.excluded.includes(item))) return false;
      } else {
        if (filterRule.excluded.includes('') || filterRule.excluded.includes(null)) return false;
      }
    } else {
      const isExcluded =
        filterRule.excluded.includes(cellVal) ||
        (cellVal === null && filterRule.excluded.includes('')) ||
        (cellVal === '' && filterRule.excluded.includes(null));
      if (isExcluded) return false;
    }
  }

  // Check included
  if (filterRule.included && Array.isArray(filterRule.included)) {
    if (Array.isArray(cellVal)) {
      const items = cellVal.filter((x) => x !== 'L');
      if (items.length > 0) {
        if (!items.some((item) => filterRule.included.includes(item))) return false;
      } else {
        if (!filterRule.included.includes('') && !filterRule.included.includes(null)) return false;
      }
    } else {
      const isIncluded =
        filterRule.included.includes(cellVal) ||
        (cellVal === null && filterRule.included.includes('')) ||
        (cellVal === '' && filterRule.included.includes(null));
      if (!isIncluded) return false;
    }
  }

  // Check numeric / date range min / max
  if (
    typeof filterRule.min === 'number' &&
    cellVal !== null &&
    cellVal !== '' &&
    cellVal !== undefined
  ) {
    if (Number(cellVal) < filterRule.min) return false;
  }
  if (
    typeof filterRule.max === 'number' &&
    cellVal !== null &&
    cellVal !== '' &&
    cellVal !== undefined
  ) {
    if (Number(cellVal) > filterRule.max) return false;
  }

  return true;
}

// Follow linked section refs up the chain
function getLinkedSectionRefs(sections, startSectionRef) {
  const refs = [];
  let currentRef = startSectionRef;
  const visited = new Set();
  while (currentRef && !visited.has(currentRef)) {
    visited.add(currentRef);
    refs.push(currentRef);
    const sec = sections.find((s) => s.id === currentRef);
    if (sec && sec.linkSrcSectionRef && sec.linkSrcSectionRef !== currentRef) {
      currentRef = sec.linkSrcSectionRef;
    } else {
      break;
    }
  }
  return refs;
}

// Find widget's own section in _grist_Views_section
function findWidgetSection(sections, tableId, tables) {
  const currentTable = tables.find((t) => t.tableId === tableId);
  const currentTableRef = currentTable ? currentTable.id : null;
  const customSections = sections.filter(
    (s) => s.parentKey === 'custom' && (!currentTableRef || s.tableRef === currentTableRef)
  );

  if (customSections.length === 0) return null;
  if (customSections.length === 1) return customSections[0];

  const origin = window.location.origin;

  // 1. Try matching by URL origin or widgetId
  for (const s of customSections) {
    try {
      const opt = typeof s.options === 'string' ? JSON.parse(s.options || '{}') : s.options;
      const cv = typeof opt.customView === 'string' ? JSON.parse(opt.customView) : opt.customView;
      if (cv && cv.url && cv.url.startsWith(origin)) {
        return s;
      }
      if (
        (cv && cv.widgetId === '@pfsf/widget-batch-emailing') ||
        cv?.widgetDef?.widgetId === '@pfsf/widget-batch-emailing'
      ) {
        return s;
      }
    } catch (_) {}
  }

  // 2. Try matching by columnsMapping containing 'emails'
  for (const s of customSections) {
    try {
      const opt = typeof s.options === 'string' ? JSON.parse(s.options || '{}') : s.options;
      const cv = typeof opt.customView === 'string' ? JSON.parse(opt.customView) : opt.customView;
      if (cv && cv.columnsMapping && 'emails' in cv.columnsMapping) {
        return s;
      }
    } catch (_) {}
  }

  return customSections[0];
}

// Resolve filtered records based on linked source view's active filters
async function resolveFilteredRecords(records) {
  if (!records || records.length === 0) return records || [];
  try {
    const tableId = await grist.getSelectedTableId();
    const [rawTables, rawSections, rawCols, rawFilters] = await Promise.all([
      grist.docApi.fetchTable('_grist_Tables'),
      grist.docApi.fetchTable('_grist_Views_section'),
      grist.docApi.fetchTable('_grist_Tables_column'),
      grist.docApi.fetchTable('_grist_Filters')
    ]);

    const tables = toRecords(rawTables);
    const sections = toRecords(rawSections);
    const columns = toRecords(rawCols);
    const filters = toRecords(rawFilters);

    const mySection = findWidgetSection(sections, tableId, tables);
    const linkSrcSectionRef = mySection ? mySection.linkSrcSectionRef : 0;

    // If source is "base complète" (not linked to another view), return all records
    if (!linkSrcSectionRef) {
      return records;
    }

    const linkedRefs = getLinkedSectionRefs(sections, linkSrcSectionRef);
    const srcFilters = filters.filter((f) => linkedRefs.includes(f.viewSectionRef) && f.filter);

    if (srcFilters.length === 0) {
      return records;
    }

    const colMap = new Map();
    columns.forEach((c) => colMap.set(c.id, c.colId));

    return records.filter((rec) => {
      for (const f of srcFilters) {
        const colId = colMap.get(f.colRef);
        if (!colId) continue;
        try {
          const rule = typeof f.filter === 'string' ? JSON.parse(f.filter) : f.filter;
          if (!matchesFilter(rec[colId], rule)) return false;
        } catch (_) {}
      }
      return true;
    });
  } catch (err) {
    console.warn('Error resolving source view filters:', err);
    return records;
  }
}

// Apply filtered records to the widget UI
function applyFilteredRecords(filteredRecords) {
  if (!rawRecords || rawRecords.length === 0) {
    emailList = [...manuallyAddedEmails];
    updateRecipientsDisplay();
    updateRemovedEmailsDisplay();
    return;
  }

  mappedColumns = grist.mapColumnNames(rawRecords[0]);

  if (mappedColumns) {
    const tableEmails = [
      ...new Set(
        filteredRecords
          .map((record) => grist.mapColumnNames(record).emails)
          .filter((email) => email && email.trim() !== '')
          .flatMap((email) =>
            email
              .split(',')
              .map((e) => e.trim())
              .filter(Boolean)
          )
      )
    ];

    // If a previously manual email is now in table data, remove from manual set
    tableEmails.forEach((email) => manuallyAddedEmails.delete(email));

    // Combine table emails and manually added emails
    emailList = [...new Set([...tableEmails, ...manuallyAddedEmails])];

    updateRecipientsDisplay();
    updateRemovedEmailsDisplay();

    // Template extraction from first row if content mapped
    if (filteredRecords.length > 0) {
      const firstRowMapped = grist.mapColumnNames(filteredRecords[0]);
      if (firstRowMapped && firstRowMapped.content) {
        const { subject, content } = _parseContentAndSubject(firstRowMapped.content);
        if (subject && subjectInput && !subjectInput.value) {
          subjectInput.value = subject;
        }
        if (content && emailContent && !emailContent.value) {
          emailContent.value = content;
        }
      }
    }
  } else {
    showError(t('configError'));
  }
}

// Synchronize data and apply filters
async function syncData() {
  if (isSyncing) return;
  isSyncing = true;
  try {
    const filtered = await resolveFilteredRecords(rawRecords);
    applyFilteredRecords(filtered);
  } catch (err) {
    console.error('Error syncing records:', err);
  } finally {
    isSyncing = false;
  }
}

// Lightweight check to detect filter or linking changes
async function checkAndSync() {
  if (isSyncing || !rawRecords || rawRecords.length === 0) return;
  try {
    const [rawFilters, rawSections] = await Promise.all([
      grist.docApi.fetchTable('_grist_Filters'),
      grist.docApi.fetchTable('_grist_Views_section')
    ]);
    const fingerprint =
      JSON.stringify(rawFilters) + '|' + JSON.stringify(rawSections.linkSrcSectionRef || '');
    if (fingerprint !== lastSyncFingerprint) {
      lastSyncFingerprint = fingerprint;
      await syncData();
    }
  } catch (_) {}
}

// Handle record updates from Grist
grist.onRecords(function (records, mappings) {
  rawRecords = records || [];
  _currentMappings = mappings || {};
  syncData();
});

// React to option changes (such as SELECT BY or creator panel changes)
grist.onOptions(function () {
  checkAndSync();
});

// React to cursor movement in the source table
grist.onRecord(function () {
  checkAndSync();
});

// React when window regains focus or visibility
window.addEventListener('focus', checkAndSync);
document.addEventListener('visibilitychange', function () {
  if (!document.hidden) checkAndSync();
});

// Periodic lightweight check (every 500ms)
setInterval(checkAndSync, 500);

// Parse content to extract subject and content
function _parseContentAndSubject(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') {
    return { subject: null, content: rawContent || '' };
  }

  const trimmedContent = rawContent.trim();
  const subjectMatch = trimmedContent.match(/^\[([^\]]+)\]\s*([\s\S]*)$/);

  if (subjectMatch) {
    return {
      subject: subjectMatch[1].trim(),
      content: subjectMatch[2].trim()
    };
  }

  return { subject: null, content: trimmedContent };
}

// Get email content from textarea
function getEmailContent() {
  return emailContent ? emailContent.value.trim() : '';
}

// Create recipient DOM element (handles both normal, manual, and removed recipients)
function createRecipientElement(email, { isRemoved = false, isManual = false } = {}) {
  const div = document.createElement('div');
  div.className = `recipient${isRemoved ? ' removed' : ''}`;

  const badgeHtml = isManual ? `<span class="tag">${t('manualBadge')}</span>` : '';

  div.innerHTML = `
        <div class="recipient-info">
            <span class="recipient-email">${escapeHtml(email)}</span>
            ${badgeHtml}
        </div>
        <div class="actions">
            ${
              isRemoved
                ? `<button class="btn-icon btn-success" data-action="restore" title="${t('restoreTitle')}">↩</button>`
                : `<button class="btn-icon btn-danger" data-action="remove" title="${t('removeTitle')}">×</button>`
            }
        </div>
    `;

  const actionBtn = div.querySelector('[data-action]');
  if (actionBtn) {
    actionBtn.addEventListener('click', () => {
      if (isRemoved) {
        restoreEmail(email);
      } else {
        removeEmail(email);
      }
    });
  }

  return div;
}

// Update the combined recipients display
function updateRecipientsDisplay() {
  if (!recipientsList || !recipientsCount) return;

  recipientsList.innerHTML = '';

  const activeEmails = emailList.filter((email) => !removedEmails.has(email));
  activeEmails.forEach((email) => {
    const isManual = manuallyAddedEmails.has(email);
    recipientsList.appendChild(createRecipientElement(email, { isManual, isRemoved: false }));
  });

  recipientsCount.innerHTML = `<b>${activeEmails.length}</b> ${t('recipientsSelected')}`;
}

// Update removed emails display
function updateRemovedEmailsDisplay() {
  if (!removedEmailsList || !removedListSection) return;

  removedEmailsList.innerHTML = '';

  if (removedEmails.size > 0) {
    removedListSection.style.display = 'block';
    const titleEl = removedListSection.querySelector('h3');
    if (titleEl) {
      titleEl.textContent = t('removedRecipientsTitle');
    }
    [...removedEmails].forEach((email) => {
      removedEmailsList.appendChild(
        createRecipientElement(email, { isRemoved: true, isManual: false })
      );
    });
  } else {
    removedListSection.style.display = 'none';
  }
}

// Remove email from active list
function removeEmail(email) {
  if (manuallyAddedEmails.has(email)) {
    manuallyAddedEmails.delete(email);
    emailList = emailList.filter((e) => e !== email);
    updateRecipientsDisplay();
    showSuccess(t('removedFrom', { email }));
  } else {
    removedEmails.add(email);
    updateRecipientsDisplay();
    updateRemovedEmailsDisplay();
    showSuccess(t('removedFrom', { email }));
  }
}

// Restore email to active list
function restoreEmail(email) {
  removedEmails.delete(email);
  updateRecipientsDisplay();
  updateRemovedEmailsDisplay();
  showSuccess(t('restoredTo', { email }));
}

// Add new email manually
function addNewEmail(email) {
  const trimmed = (email || '').trim();
  if (!isValidEmail(trimmed)) {
    showError(t('invalidEmailError'));
    return;
  }

  if (emailList.includes(trimmed)) {
    if (removedEmails.has(trimmed)) {
      restoreEmail(trimmed);
      if (newEmailInput) newEmailInput.value = '';
      return;
    }
    showError(t('emailExistsError'));
    return;
  }

  manuallyAddedEmails.add(trimmed);
  emailList.push(trimmed);
  updateRecipientsDisplay();
  if (newEmailInput) newEmailInput.value = '';
  showSuccess(t('addedTo', { email: trimmed }));
}

// Show success message
function showSuccess(message) {
  if (!statusMessage) return;
  statusMessage.className = 'status-message success';
  statusMessage.textContent = message;

  setTimeout(() => {
    statusMessage.className = 'status-message';
    statusMessage.textContent = '';
  }, 3000);
}

// Show error message
function showError(message) {
  if (!statusMessage) return;
  statusMessage.className = 'status-message error';
  statusMessage.textContent = message;
}

// Validate email address
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
  // Initialize DOM elements
  recipientsList = document.getElementById('recipientsList');
  recipientsCount = document.getElementById('recipientsCount');
  removedEmailsList = document.getElementById('removedEmails');
  removedListSection = document.getElementById('removedList');
  subjectInput = document.getElementById('subject');
  emailContent = document.getElementById('emailContent');
  newEmailInput = document.getElementById('newEmail');
  addEmailBtn = document.getElementById('addEmail');
  sendEmailBtn = document.getElementById('sendEmail');
  statusMessage = document.getElementById('statusMessage');

  // Add manual email event listeners
  if (addEmailBtn) {
    addEmailBtn.addEventListener('click', () => {
      const email = newEmailInput ? newEmailInput.value : '';
      addNewEmail(email);
    });
  }

  if (newEmailInput) {
    newEmailInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addNewEmail(newEmailInput.value);
      }
    });
  }

  // Send email button listener
  if (sendEmailBtn) {
    sendEmailBtn.addEventListener('click', function () {
      if (!mappedColumns) {
        showError(t('mapEmailError'));
        return;
      }

      const activeEmails = emailList.filter((email) => !removedEmails.has(email));
      if (activeEmails.length === 0) {
        showError(t('noRecipientsError'));
        return;
      }

      const subject = subjectInput ? subjectInput.value.trim() : '';
      if (!subject) {
        showError(t('noSubjectError'));
        return;
      }

      const content = getEmailContent();
      if (!content) {
        showError(t('noContentError'));
        return;
      }

      const mailtoUrl = `mailto:${activeEmails.join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(content)}`;

      if (window.parent && window.parent !== window) {
        window.parent.open(mailtoUrl, '_blank');
      } else {
        window.open(mailtoUrl, '_blank');
      }

      showSuccess(t('emailOpened'));
    });
  }

  // Initialize language
  updateLanguage();

  // Language switcher functionality
  const currentLangElement = document.querySelector('.current-lang');
  if (currentLangElement) {
    currentLangElement.addEventListener('click', () => {
      toggleDropdown();
    });
  }

  // Close dropdown when clicking outside
  document.addEventListener('click', function (e) {
    const switcher = document.querySelector('.language-switcher');
    if (switcher && !switcher.contains(e.target)) {
      toggleDropdown(false);
    }
  });
});
