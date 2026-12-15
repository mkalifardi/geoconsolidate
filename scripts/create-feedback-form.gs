// Run createGeoConsolidateFeedback once from script.google.com.
function createGeoConsolidateFeedback() {
  const form = FormApp.create('GeoConsolidate — Public Beta Feedback');
  form.setDescription('Feedback on PVD and preloading analysis. Use synthetic or authorized information only. Responses are reviewed privately; anonymized technical feedback may be published on GitHub only with permission.');
  form.setCollectEmail(false).setLimitOneResponsePerUser(false).setPublishingSummary(false);
  form.setConfirmationMessage('Thank you for testing GeoConsolidate. Your feedback will be reviewed for future improvements.');
  form.addMultipleChoiceItem().setTitle('Professional background').setChoiceValues(['Civil engineer','Geotechnical engineer','Researcher / academic','Student','Other']).setRequired(true);
  form.addTextItem().setTitle('Application version').setHelpText('Example: 0.4.2').setRequired(true);
  form.addCheckboxItem().setTitle('Module tested').setChoiceValues(['Soil stratigraphy','Loading geometry and stress','PVD configuration','Settlement and consolidation','Sensitivity','Monitoring and Asaoka','Import/export','Other']).setRequired(true);
  form.addMultipleChoiceItem().setTitle('Feedback category').setChoiceValues(['Bug report','Engineering calculation review','Feature request','UI/UX feedback','Benchmark submission']).setRequired(true);
  form.addParagraphTextItem().setTitle('Feedback description').setHelpText('Describe the problem, steps to reproduce and actual behaviour. Include units where relevant.').setRequired(true);
  form.addParagraphTextItem().setTitle('Expected result or suggested improvement');
  form.addParagraphTextItem().setTitle('Supporting reference or synthetic example').setHelpText('Public URLs, equations or sanitized input values only.');
  form.addTextItem().setTitle('Browser and operating system');
  form.addScaleItem().setTitle('Overall usability').setBounds(1,5).setLabels('Difficult','Easy').setRequired(true);
  form.addTextItem().setTitle('Name (optional)');
  form.addTextItem().setTitle('Contact email (optional)').setHelpText('Only for follow-up; not published.');
  form.addMultipleChoiceItem().setTitle('May anonymized technical feedback be published on GitHub?').setChoiceValues(['Yes','No']).setRequired(true);
  form.addCheckboxItem().setTitle('Data confidentiality').setChoiceValues(['I have not included confidential or unauthorized information.']).setRequired(true);
  const sheet = SpreadsheetApp.create('GeoConsolidate — Beta Feedback Register');
  form.setDestination(FormApp.DestinationType.SPREADSHEET,sheet.getId());
  const triage=sheet.insertSheet('Triage');
  triage.appendRow(['Response reference','Category','Module','Permission to publish','Sanitized summary','Priority','Status','GitHub issue URL','Review notes']);
  triage.setFrozenRows(1);
  console.log('Edit form: '+form.getEditUrl());
  console.log('Responder link: '+form.getPublishedUrl());
  console.log('Private feedback register: '+sheet.getUrl());
  console.log('Open the edit link and verify Publish > General access > Anyone with the link. Test in an incognito window.');
}
