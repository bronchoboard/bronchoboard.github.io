/* Teaching content: SRC = sources, STEPS = procedure guide, FIND = visible abnormalities. Edit the text here. */
const SRC = {
  bts: ['BTS 2013', '10.1136/thoraxjnl-2013-203618'], btsq: ['BTS quality standards 2014', 'https://www.brit-thoracic.org.uk/document-library/quality-standards/flexible-bronchoscopy/bts-quality-standards-for-flexible-bronchoscopy/'],
  ind: ['ICS/NCCP/IAB 2019', '10.4103/lungindia.lungindia_108_19'], accp: ['CHEST sedation 2011', '10.1378/chest.10-3361'], chest22: ['CHEST antithrombotic 2022', '10.1016/j.chest.2022.07.025'], bal: ['ATS lavage guideline 2012', '10.1164/rccm.201202-0320ST'], cao: ['CHEST airway obstruction 2025', '10.1016/j.chest.2024.06.3804'],
  ers26: ['ERS/ESGE/ESTS 2026', '10.1183/13993003.00097-2026'], cryo: ['ERS cryobiopsy 2022', '10.1183/13993003.00425-2022'], bleed: ['Karcıoğlu 2023', '10.5578/tt.20239608'], nosep: ['Ahmed-Nusrath 2008', '10.1093/bja/aem350'], glot: ['Brancatisano 1983', '10.1152/jappl.1983.54.5.1269'], route: ['de Boer 2017', '10.1097/LBR.0000000000000356'], clock: ['Clock-face map 2022', '10.1186/s12931-022-02160-0'], jomi: ['JOMI procedure video', 'https://jomi.com/article/448/flexible-bronchoscopy-and-bronchoalveolar-lavage-(bal)/transcript'],
  ishlt: ['ISHLT lavage consensus 2020', '10.1016/j.healun.2020.07.006'], spr: ['Lavage chapter, Springer', '10.1007/978-1-4614-4292-9_16'], samps: ['Sampsonas 2011', '10.1002/cncr.25905'], wang21: ['Wang 2021', '10.1186/s12890-021-01744-8'], link76: ['Link 1976', '10.1213/00000539-197603000-00036'], kuz: ['Kuzenski 1978', 'https://pubmed.ncbi.nlm.nih.gov/248202/'], jung: ['Jung, CHEST 1976', '10.1378/chest.69.2.179'],
  ues: ['Sivarao 2000', '10.1016/s0002-9343(99)00337-x'], puma: ['PUMA guideline 2022', '10.1111/anae.15817'], tefc: ['Br J Anaesth 2019, case', '10.1016/j.bja.2019.01.005'], awk: ['Anaesth Reports 2021, case', '10.1002/anr3.12094'],
  heid: ['Heidegger 2007', '10.1097/01.anes.0000281925.61143.b5'], vaso: ['Albannai 2026', '10.3390/jcm15229087'],
  use: ['Usual practice, no guideline cited', ''],
  chi: ['Chi 2016', '10.17245/jdapm.2016.16.2.103'], arun: ['Arun 2024', '10.1093/dmfr/twae038'], epos: ['EPOS 2020', '10.4193/Rhin20.600'], epi: ['AAO-HNS nosebleed guideline 2020', '10.1177/0194599819890327'], npc: ['Chen, Lancet 2019', '10.1016/S0140-6736(19)30956-0'], npc2: ['Gaylard 2026', '10.1136/bcr-2026-275300'], leech: ['Pandey 2025', '10.1177/01455613251345419'], leech2: ['Debbagh 2026', '10.7759/cureus.114750'], vall: ['Kumar 2019', '10.1007/s12630-019-01483-9'],
  epig: ['Bridwell 2022', '10.1016/j.ajem.2022.04.018'], vfi: ['Rosenthal 2007', '10.1097/MLG.0b013e3180de4d49'], ilo: ['ERS/ELS statement 2017', '10.1183/13993003.02221-2016'], bvf: ['Pickhard 2013', '10.1055/s-0032-1331162'], leuk: ['Campo 2022', '10.1177/0145561320973770'], candi: ['Mesolella 2021', '10.1177/0145561320907166'], shah: ['Shah atlas 2012, chapter 3', ''], cand: ['Gumussoy 2019', '10.1177/0003489419848792'], lca: ['Hrelec 2021', '10.1007/s11864-021-00881-w'], ltb: ['El Ayoubi 2014', '10.1016/j.anorl.2013.10.005'], rrp: ['Fortes 2017', '10.1016/j.rmed.2017.03.030'], lpr: ['San Diego Consensus', '10.14309/ajg.0000000000003482'], alm: ['Mills 2024', '10.1002/ohn.639'],
  sgs: ['Lavrysen 2019', '10.3389/fsurg.2019.00075'], gpa: ['Daum 1995', '10.1164/ajrccm.151.2.7842215'], gpa2: ['Terrier 2015', '10.1093/rheumatology/kev129'], pits: ['Ayten 2022', '10.1053/j.jvca.2022.02.009'], lac: ['Mitropoulos 2021', '10.1183/23120541.00055-2021'], mar: ['Marini 2017', '10.1007/s13244-016-0537-y'], sab: ['Ciccarese 2014', '10.1007/s11547-013-0318-3'], to: ['Wang 2016', '10.1097/MD.0000000000003396'], amy: ['Riehani 2023', '10.1016/j.rmed.2023.107407'], amy2: ['Karimi 2024', '10.7759/cureus.71658'], rp: ['Wang 2020', '10.1002/rcr2.651'], rp2: ['Zhai 2023', '10.1017/S002221512200038X'], mk: ['Krustins 2013', '10.1016/j.rmed.2013.08.042'], woo: ['Wooten 2014', '10.1002/ca.22351'], ttu: ['Eichhorn 2024', '10.1055/a-2223-1175'], tef: ['Pelc 2001', 'https://pubmed.ncbi.nlm.nih.gov/11859645/'], tbi: ['Herrmann 2024', '10.1055/a-2182-7126'],
  nag: ['Nagashima 2017', '10.1007/s11748-017-0754-4'], nag1: ['Nagashima 2015', '10.1007/s11748-015-0531-1'],
  carc: ['Gao 2020', '10.1097/LBR.0000000000000639'], ham: ['Rodrigues 2011', '10.1590/s1806-37132011000600014'], ebm: ['Dalar 2016', '10.1016/j.resinv.2015.09.001'], mel: ['Chaussende 2017', '10.1111/crj.12456'], fb: ['Sehgal 2015', '10.4187/respcare.03976'], ltx: ['Crespo 2021', '10.21037/jtd-20-2696'],
  tb: ['Chung, CHEST 2000', '10.1378/chest.117.2.385'], tb2: ['Mohd Esa 2022', '10.3390/jcm11030676'], hyd: ['Komurcuoglu 2012', '10.3109/01902148.2012.684757'], hyd2: ['Sharif 2011', '10.1097/LBR.0b013e31823504ac'], anth: ['Gupta 2011', '10.5588/ijtld.10.0308'], anth2: ['Ahmed 2024', '10.7759/cureus.73499'], sarc: ['Torrington, CHEST 1997', '10.1378/chest.111.3.619'], lith: ['Menivale 2005', '10.1016/j.athoracsur.2003.10.124'], dieu: ['Shi 2023', '10.1186/s13019-023-02279-1'], dieu2: ['Qian 2019', '10.1186/s12890-019-0863-1'], abpa: ['ISHAM-ABPA 2024', '10.1183/13993003.00061-2024'], pb: ['Eberlein 2008', '10.1097/MAJ.0b013e318068b60e'], asp: ['Kramer 1991', '10.1164/ajrccm/144.3_Pt_1.552'], muc: ['Kim 2020', '10.3390/medicina56020064'],
  bi: ['Thompson, CHEST 1993', '10.1378/chest.103.5.1482'], hem: ['Kathuria 2020', '10.1186/s40560-020-00441-8'], dah: ['Cartin-Ceba 2014', '10.1002/acr.22109'], pap: ['ERS guideline 2024', '10.1183/13993003.00725-2024'], burn: ['Amarasekera 2025', '10.1016/j.burns.2025.107721'], bpf: ['Clark 2020', '10.1016/j.thorsurg.2020.04.008'], gha: ['Ghaye 2001', '10.1148/radiographics.21.1.g01ja06105'], maki: ['Maki 2020', '10.1007/s00595-020-01991-y'], ying: ['Ying 2020', '10.1002/ca.23563'], miu: ['Miura 2023', '10.1093/icvts/ivad136'], zhao: ['Zhao 2009', '10.1007/s00276-008-0404-8']
};
/* line = [text, [source, grade], ...]; go = start point in the simulator */
const STEPS = [
 ['Before the day', [
  { id: 'ind', t: 'Confirm the reason', l: [
   ['Common diagnostic reasons: suspected infection, suspected lung cancer, haemoptysis and interstitial lung disease. Common therapeutic reasons: retained secretions and foreign body.', ['ind']],
   ['Suspected lung cancer: do the chest CT before the bronchoscopy, and have it open in the room.', ['bts', 'D'], ['btsq']],
   ['Suspected TB with no sputum or a negative smear is a valid reason.', ['bts', 'C'], ['ind', '2A']],
   ['Haemoptysis with a normal CT: still consider it if cancer risk is high or bleeding goes on.', ['bts', 'D']]] },
  { id: 'con', t: 'Look for reasons to stop or delay', l: [
   ['Absolute: no informed consent, profound refractory hypoxaemia, severe bleeding tendency that cannot be corrected, malignant arrhythmia.', ['ind']],
   ['Relative: poor cooperation, recent MI or unstable angina, respiratory failure, uncontrolled hypertension, unstable arrhythmia, uraemia if biopsy is planned.', ['ind']],
   ['After a myocardial infarction, ideally wait 4 weeks. If it is needed within 4 to 6 weeks, speak to cardiology first.', ['bts', 'D']],
   ['Asthma and COPD: optimise treatment first, above all before lavage. Be careful with sedation in COPD.', ['bts', 'C, D'], ['ind', '2A, 3A']],
   ['Age alone is not a contraindication.', ['bts', 'D']],
   ['Be cautious with raised intracranial pressure.', ['bts', 'D']]] },
  { id: 'bleed', t: 'Check bleeding risk and drugs', l: [
   ['Test clotting, platelets and haemoglobin when there is a clinical risk factor. Routine testing of everyone is not advised.', ['bts', 'D'], ['ind', '3B']],
   ['Platelets: at least 20,000/µL for lavage.', ['bts', 'D'], ['ind', '3B']],
   ['Platelets: at least 50,000/µL for endobronchial or transbronchial biopsy.', ['ind', '3B']],
   ['Low-dose aspirin can continue.', ['bts', 'C'], ['ind', '2A']],
   ['Clopidogrel: stop 7 days before biopsy (BTS) or at least 5 days (Indian guideline, also for prasugrel and ticagrelor). With a coronary stent, ask cardiology before stopping.', ['bts', 'C'], ['ind', '2A']],
   ['Warfarin: stop at least 5 days before biopsy or needle aspiration, and confirm INR below 1.5.', ['ind', '3A']],
   ['Direct oral anticoagulants: stop at least 2 days before biopsy or needle aspiration. Allow for renal function.', ['ind', '3A']]] },
  { id: 'prep', t: 'Prepare the patient', l: [
   ['Give verbal and written information: why, what to expect, and complications.', ['bts', 'C']],
   ['Take written consent for each sampling procedure that is planned.', ['ind', 'UPP'], ['btsq']],
   ['Risks to quote: serious complications about 1% (1.08%) and death about 0.02% in a series of 20,986 procedures.', ['ind']],
   ['Fasting: no food for 4 hours, clear fluids until 2 hours before.', ['bts', 'D'], ['ind', '3A']],
   ['No routine antibiotic prophylaxis.', ['bts', 'B'], ['ind', '1A']],
   ['No routine atropine or other anticholinergic.', ['bts', 'A'], ['accp'], ['ind', '1A']]] }]],
 ['In the room', [
  { id: 'chk', t: 'Safety check and monitoring', l: [
   ['Do a safety checklist before sedation, and again before the patient leaves the room.', ['btsq']],
   ['Confirm identity, consent, allergies, drugs, fasting and the CT side.', ['ind', 'UPP'], ['use']],
   ['IV access before sedation, kept until discharge.', ['bts', 'good practice'], ['ind', 'UPP']],
   ['Record heart rate, blood pressure and oxygen saturation before, during and after. Continuous pulse oximetry.', ['bts', 'C, D'], ['ind', '3A']],
   ['ECG if there is cardiac disease or high arrhythmia risk. Resuscitation equipment ready.', ['bts', 'D'], ['ind', '3A']],
   ['Oxygen if saturation falls more than 4%, or stays below 90% for over 1 minute.', ['bts', 'D'], ['ind', '3A']],
   ['Wear gown, gloves, eye protection and mask. Use an N95 and a ventilated room if TB is possible.', ['ind', '3A'], ['bts', 'good practice']]] },
  { id: 'sed', t: 'Sedation', l: [
   ['Offer IV sedation if there is no contraindication. Some patients tolerate the test without it, so respect their choice.', ['bts', 'B'], ['accp']],
   ['Keep verbal contact possible at all times. Record sedation depth.', ['bts', 'D'], ['btsq']],
   ['Midazolam is the preferred IV drug. Draw up no more than 5 mg if under 70 years, or 2 mg if over 70. Stock only the 1 mg/mL strength.', ['bts', 'B, D']],
   ['If an opioid is added, give the opioid first and use a short-acting one.', ['bts', 'D']],
   ['Propofol only by someone formally trained in it.', ['bts', 'B'], ['ind', '2A']]], tab: [['Drug (adult, IV)', 'First dose', 'Extra doses', 'Usual maximum'],
    ['Midazolam', '2 to 2.5 mg; frail or elderly 0.5 to 1 mg', '1 mg every 2 to 10 min', '3.5 to 7 mg; frail or elderly 3.5 mg'], ['Fentanyl', '25 µg', '25 µg', '50 µg'], ['Alfentanil', '250 µg', '250 µg', '500 µg'], ['Flumazenil (reverses midazolam)', '200 µg over 15 s', '100 µg every 60 s', '1 mg'], ['Naloxone (reverses opioid)', '100 to 200 µg', '100 µg every 2 min', 'to effect']], tn: [['Doses from the BTS table, which is guidance only. Check your own formulary. Both antidotes wear off before the drugs they reverse, so keep observing.', ['btsq']]] },
  { id: 'lid', t: 'Topical anaesthesia', l: [
   ['Nose: 2% lidocaine gel, 6 mL (120 mg).', ['bts', 'A'], ['btsq'], ['ind', '1A']],
   ['Throat: 10% lidocaine spray, 3 to 5 puffs (10 mg each).', ['btsq'], ['ind', 'UPP']],
   ['Cords and airways: 1% lidocaine in 2 mL boluses through the scope ("spray as you go").', ['bts', 'A'], ['btsq'], ['ind', '1A']],
   ['Do not use nebulised lidocaine.', ['bts', 'B'], ['ind', '1A']],
   ['Count every route and record the total. Use the lowest dose that works. Suggested upper limit 8 mg/kg; less with liver, heart or renal impairment.', ['ind', '2A'], ['bts', 'D']],
   ['Toxicity: dizziness, euphoria, then seizures, hypotension, wide QRS, asystole. Stop, call for help and resuscitate.', ['ind'], ['use']]] }]],
 ['The examination', [
  { id: 'nose', t: 'Nose', go: 'nose', l: [
   ['Nasal and oral routes are both suitable. Prefer oral for a large scope, foreign body, or low platelets.', ['ind', '3A, UPP']],
   ['In a trial of 66 patients without sedation, the cords were reached in 24 s through the mouth and 52 s through the nose, and about half of nasal attempts had to change route.', ['route']],
   ['Look at both sides and choose the wider passage.', ['chi'], ['use']],
   ['Follow the floor of the nose, below the inferior turbinate. The upper pathway caused more epistaxis in a tracheal tube trial.', ['nosep']],
   ['Where it is tight, push gently and turn the scope a little. Never push against firm resistance: change side or go through the mouth.', ['use']],
   ['Vasoconstrictor drops have not been shown to help. A review of four trials found no clear gain in time, pain or mucosal injury, with very low certainty.', ['vaso']]] },
  { id: 'lar', t: 'Pharynx and larynx', go: 'larynx', l: [
   ['Keep in the midline, pass behind the epiglottis, and stop above the cords.', ['use']],
   ['Before anaesthetising the cords further, look at their shape and movement in quiet breathing and on "ee".', ['use']],
   ['Drop 1% lidocaine on the cords and wait. Onset is 3 to 5 minutes; the simulator shortens this to 7 seconds.', ['btsq']],
   ['Do not touch the cords. After careful nasal fibreoptic intubation 8.5% of 130 patients still had changes on the cords. None of them lasted. Here more than three hits leave a bruise and swelling; that number is set for teaching.', ['heid'], ['use']],
   ['Pass between the cords in inspiration, when they are open, without touching them. In 12 healthy adults the glottis was about 10 mm wide on inspiration and 5.7 mm on expiration.', ['use'], ['glot']]] },
  { id: 'oes', t: 'Oesophagus: the wrong way', go: 'oes', l: [
   ['Where it is: behind the larynx. Its closed mouth is the wide crease that joins the two piriform sinuses, between the back of the cricoid and arytenoids in front and the cricopharyngeus muscle behind.', ['ues']],
   ['How you get there: the tip follows the back wall of the throat, or you push while the cords are closed. Stay in front of the arytenoids and pass when the cords are open.', ['use']],
   ['The mouth is a muscle that is closed at rest and gives way when it is stretched. Resistance behind the larynx is a warning: withdraw.', ['ues'], ['use']],
   ['Know the trachea by its rings in front, its flat muscle behind and the carina. If you cannot see them, do not go on.', ['puma']],
   ['In one infant, a scope passed through the breathing tube showed muscular folds and no trachea: the tube was in the oesophagus.', ['tefc']],
   ['One landmark is not enough. In one case a narrowing below the cords was taken for the carina. Look for the carina and both main bronchi.', ['awk']],
   ['Withdraw to the throat, clean the lens, find the cords again. Never push against the wall: the oesophagus can tear.', ['use']]] },
  { id: 'insp', t: 'Trachea and systematic inspection', go: 'exam', l: [
   ['Trachea: rings in front, membrane behind. Watch the shape in expiration and cough. The carina should be sharp and move with breathing.', ['use']],
   ['Use the same order every time. Inspect the normal side first when you know which side is diseased.', ['use']],
   ['Right: upper lobe (RB1, RB2, RB3), bronchus intermedius, middle lobe (RB4, RB5), RB6 opposite it, then RB7, RB8, RB9, RB10.', ['clock'], ['jomi']],
   ['Left: upper division (LB1+2, LB3), lingula (LB4, LB5), LB6, then LB7+8, LB9, LB10.', ['clock'], ['jomi']],
   ['In each opening check four things: lumen, mucosa, secretions, movement. Name the segment when you record a finding.', ['use']],
   ['Keep suction short, because it bruises the mucosa and looks like disease.', ['use'], ['bi']]] },
  { id: 'suc', t: 'Suction without injury', l: [
   ['Keep the tip in the middle of the airway, and suction in short bursts while you watch the wall.', ['use']],
   ['Too close, the wall is drawn into the channel. It leaves a round red mark that oozes and stops by itself.', ['use'], ['link76']],
   ['Seen through a bronchoscope in dogs, suction catheters often caught the wall in lobar and segmental bronchi, and seldom in the trachea.', ['link76']],
   ['More vacuum, more harm: 200 mmHg injured the airway more than 100 mmHg and removed about the same amount of mucus. This was seen in two dogs.', ['kuz']],
   ['In patients the harm came from repeated, forceful and strong suction, not from the type of catheter.', ['jung']]] }]],
 ['Sampling', [
  { id: 'ord', t: 'Order of samples', l: [
   ['Usual order: needle aspiration of nodes, lavage, washings, brushings, biopsy, then washings again.', ['ind', 'UPP']],
   ['Diffuse lung disease with lavage for cell count: do the lavage first, before any blood.', ['ind', 'UPP']]] },
  { id: 'vol', t: 'How much normal saline', l: [
   ['The wash is normal saline. Bronchial washing and lavage use the same fluid; they differ in the amount, and in whether the scope is wedged.', ['use']],
   ['To clear the lens: about 10 mL, then suction.', ['use']],
   ['Thick mucus: portions of about 20 mL, each one suctioned back.', ['spr']],
   ['Washing for cytology: at least 20 mL on the site. For a tumour you can see, more adds nothing. For one you cannot see, give more.', ['ind', 'UPP']],
   ['Lavage: 100 to 200 mL in all. The limits differ: ATS 100 to 300 mL, BTS 60 to 180 mL.', ['ind', '2A'], ['bal'], ['ishlt']],
   ['Portions of 20 mL suit most patients. In COPD, two portions of 50 mL lowered the saturation more than five of 20 mL.', ['ind', 'UPP']],
   ['Suction straight after each portion, gently, below 100 mmHg, without closing the airway.', ['ishlt'], ['ind', '3A'], ['bal']],
   ['Return: at least 10% is needed, and 30% or more is better for a cell count. In 284 patients about 57% came back.', ['ind', '2A'], ['bal'], ['samps']],
   ['Stop when less than 5% of each portion comes back, or when more than 100 mL stays in the lung.', ['bal'], ['ind']],
   ['More saline, less oxygen: the saturation fell in 15% of patients with 200 mL and in 7% with 100 mL. On modified high-flow oxygen, more than 60 mL was a risk factor.', ['ind'], ['wang21']],
   ['A wash that runs away in the trachea is lost. With the patient on the back it runs into the lower lobes and brings on a cough.', ['use']]] },
  { id: 'bal', t: 'Bronchoalveolar lavage', l: [
   ['Diffuse disease: middle lobe or lingula. Patchy disease: the segment chosen on CT.', ['ind', '2A']],
   ['Wedge the scope, then instil 100 to 200 mL of saline in 2 to 5 portions.', ['ind', '2A, UPP']],
   ['Suction gently, below 100 mmHg, so the airway does not collapse. Aim for at least 10% return.', ['ind', '2A, 3A']],
   ['Interpret the cell count together with CT and the clinical picture, not alone.', ['bal']],
   ['Suspected TB: send smear and culture, and collect sputum after the procedure too.', ['bts', 'C'], ['ind', '2A']]] },
  { id: 'bx', t: 'Biopsy, brushings and washings', l: [
   ['Visible tumour: at least 5 biopsies, plus brushings and washings. Target: diagnosis in at least 85%.', ['bts', 'B, D'], ['ind', '3A']],
   ['Necrotic or submucosal lesion: add needle aspiration, because forceps may miss it.', ['ind', '2A']],
   ['Suspected sarcoidosis: add bronchial mucosal biopsies to the transbronchial ones.', ['ind', '1A'], ['bts', 'C']],
   ['Diffuse lung disease, transbronchial forceps biopsy: 5 to 6 samples, all from one lung.', ['bts', 'D'], ['ind', '3A']],
   ['Never biopsy a pulsating or unexplained smooth vascular nodule. See Dieulafoy lesion under Findings.', ['dieu2']],
   ['Nodes and cryobiopsy need their own training. Simulation is suggested for EBUS, and training is advised for cryobiopsy.', ['ers26'], ['cryo']]] }]],
 ['If something goes wrong', [
  { id: 'hae', t: 'Bleeding', go: 'trachea', l: [
   ['Mild: continuous suction is enough.', ['ind']],
   ['Moderate: wedge the scope in the bleeding segment and give cold saline or adrenaline through it. The evidence for these agents is limited, and there is no agreed dose.', ['ind'], ['bleed']],
   ['Severe: call for help, turn the bleeding side down, protect the good lung, and prepare a blocker or intubation.', ['ind'], ['hem'], ['use']],
   ['Do not lose the view. If you withdraw, the clot may fill the airway.', ['use']]] },
  { id: 'hyp', t: 'Low oxygen, spasm, pneumothorax', l: [
   ['Falling saturation: stop suction, withdraw to the trachea or out, raise oxygen, open the airway, and check sedation depth.', ['use']],
   ['Laryngospasm or bronchospasm: withdraw, give oxygen, treat the spasm, and call for anaesthetic help early.', ['use']],
   ['Chest pain or breathlessness after transbronchial biopsy: chest X-ray at once. Without symptoms a routine film is not essential; if you take one, wait at least 2 hours.', ['bts', 'D'], ['ind', '3A']]] }]],
 ['Afterwards', [
  { id: 'rec', t: 'Recovery and discharge', l: [
   ['Record consciousness, heart rate, respiratory rate, blood pressure and saturation straight after, and repeat.', ['ind', '3A']],
   ['Keep the patient until consciousness and observations are back to baseline.', ['ind', '3A']],
   ['No food or drink until the throat is no longer numb. Lidocaine lasts 60 to 90 minutes.', ['btsq'], ['use']],
   ['After sedation: no driving, machinery or legal documents for 24 hours.', ['bts', 'good practice']],
   ['Give written advice on fever, bleeding, chest pain and breathlessness, and who to call.', ['bts', 'C, D'], ['ind', 'UPP']]] },
  { id: 'rep', t: 'Report and scope care', l: [
   ['Report: reason, drugs and total lidocaine, route, cords, each segment seen, findings with site, samples, complications, plan.', ['use']],
   ['Leak-test and clean the channels at once, then disinfect in an automated reprocessor where available. Final rinse with sterile or filtered water.', ['ind', '3A'], ['bts', 'D']],
   ['Store hanging without valves, in a drying cabinet if possible. Record scope and patient for tracing.', ['ind', '3A'], ['bts', 'D']]] }]]
];
const DIFFER = [
 ['Clopidogrel', 'BTS says 7 days; the Indian guideline says at least 5.', ['bts'], ['ind']],
 ['Heparin bridging', 'The Indian guideline (2019) advises it in patients at high risk of thrombosis. CHEST (2022) strongly recommends against it in atrial fibrillation. Decide with cardiology or haematology.', ['ind'], ['chest22']],
 ['Alcohol flush of the scope', 'The Indian guideline ends with 70% alcohol. BTS no longer recommends it.', ['ind'], ['bts']],
 ['Bronchodilator before the test', 'BTS says consider it in asthma. The Indian guideline says it is not needed if the disease is controlled.', ['bts'], ['ind']]
];
/* [site, [name, tags, what you see, what to think and do, sources, caution]] ; tags: T tumour, I infection, F inflammation, S structure, B bleeding, X foreign body or procedure, N normal variant */
const FIND = [
 ['Nose', 'nose', [
  ['Septal deviation or spur', 'S', 'The septum bows or juts to one side and the passage narrows.', 'Compare both sides and use the wider one. This simulator\'s left nostril is an example.', ['chi', 'arun']],
  ['Large inferior turbinate', 'S', 'A swollen turbinate fills the passage and touches the septum.', 'Stay on the floor of the nose, change side, or go through the mouth.', ['arun', 'nosep']],
  ['Nasal polyps', 'F', 'Smooth, pale, glistening sacs, usually on both sides, coming from the middle meatus.', 'Ask about asthma and aspirin sensitivity. A polyp on one side only needs ENT review to exclude a tumour.', ['epos']],
  ['Crusts, ulcers or septal perforation', 'F', 'Thick bloody crusts, raw mucosa, or a hole in the septum.', 'Think of granulomatosis with polyangiitis, other vasculitis, infection, drugs or previous surgery. Then look closely below the cords.', ['epos', 'gpa2']],
  ['Epistaxis', 'B', 'Fresh blood, often from the front of the septum, or a trickle running back into the pharynx. Small red vascular spots suggest hereditary telangiectasia.', 'Stop and compress the soft lower third of the nose firmly for at least 5 minutes. Do not mistake it for bleeding from the lung.', ['epi']]]],
 ['Pharynx', 'pharynx', [
  ['Nasopharyngeal carcinoma', 'T', 'A bulge, ulcer or subtle polypoid change on one side, typically in the fossa of Rosenmüller beside the Eustachian opening.', 'Ask about neck lump, blocked ear and nosebleeds. Refer for biopsy, and repeat it if suspicion remains, because early disease can be missed on imaging.', ['npc', 'npc2']],
  ['Vallecular cyst', 'S', 'A smooth, round, thin-walled swelling between the tongue base and the epiglottis.', 'Do not push past it. It can block the airway, so warn the anaesthetist.', ['vall']],
  ['Leech', 'X', 'A dark, soft, moving body attached to the mucosa, with steady oozing. It can be in the nose, pharynx, larynx or trachea.', 'Ask about drinking or swimming in untreated fresh water. Hold it firmly to remove it, since it can move further down. Its saliva stops clotting.', ['leech', 'leech2']]]],
 ['Larynx', 'larynx', [
  ['Acute epiglottitis', 'I', 'A red, swollen epiglottis and aryepiglottic folds, with pooled saliva.', 'Stop. Do not touch it. Call anaesthesia and ENT, and secure the airway first.', ['epig'], 'Airway emergency'],
  ['Vocal cord palsy', 'S', 'One cord stays still and does not open in inspiration. If both are affected, only a narrow slit remains.', 'Surgery is the most common cause. If unexplained, look for lung cancer, mediastinal nodes or thyroid disease with CT from skull base to upper chest. A left palsy points to the aortopulmonary window.', ['vfi']],
  ['Inducible laryngeal obstruction', 'S', 'The cords or the tissue above them close during breathing in, on and off, while the anatomy is normal.', 'It mimics asthma. It must be seen during symptoms. Sedation can hide it.', ['ilo']],
  ['Nodules, polyp, cyst, Reinke oedema', 'F', 'Nodules: small and paired, facing each other. Polyp or cyst: usually one side. Reinke oedema: pale, baggy swelling of both cords, usually in smokers.', 'Benign, and linked to voice use, smoking and reflux. Send to ENT if hoarseness lasts.', ['bvf']],
  ['Granuloma of the arytenoid', 'X', 'A smooth, rounded, pink or red lump at the back of the cord.', 'Think of recent intubation, voice strain or reflux.', ['bvf']],
  ['Leukoplakia', 'T', 'A white plaque on the cord that does not wipe away.', 'It can be harmless or precancer. Refer for biopsy. Candida can look the same, especially with inhaled steroids.', ['leuk', 'cand']],
  ['Laryngeal candidiasis', 'I', 'Cream-white plaques on red mucosa of the cords and the tissue above them. Swelling, ulcers or a mass are possible.', 'Ask about inhaled steroid, antibiotics and immunity. It can mimic cancer, so biopsy a plaque that stays after treatment.', ['candi', 'cand']],
  ['Laryngeal carcinoma', 'T', 'An irregular, raised or ulcerated lesion that bleeds easily. The cord may be fixed.', 'Refer to ENT urgently. Finish the airway inspection only if breathing is safe.', ['lca']],
  ['Laryngeal tuberculosis', 'I', 'Not specific: redness, ulcers, granular areas or a mass. It can look exactly like cancer.', 'Send tissue for both histology and TB. Use full airborne precautions.', ['ltb']],
  ['Papillomatosis', 'T', 'Clusters of wart-like, finger-like growths, mostly on the larynx, sometimes in the trachea and bronchi.', 'Caused by HPV. It comes back, and it can rarely turn into squamous carcinoma, so take biopsies.', ['rrp']],
  ['Redness and swelling at the back of the larynx', 'F', 'Red, thick mucosa over the arytenoids.', 'Often blamed on reflux, but appearance alone cannot diagnose reflux disease.', ['lpr']],
  ['Adult laryngomalacia', 'S', 'Loose tissue above the cords is sucked inwards on breathing in.', 'Consider it in stridor or exercise-related breathlessness.', ['alm']]]],
 ['Subglottis and trachea', 'trachea', [
  ['Subglottic stenosis', 'S', 'A ring-shaped narrowing just below the cords.', 'Think of previous intubation, granulomatosis with polyangiitis, or idiopathic disease in middle age. Do not force the scope through.', ['sgs', 'gpa2']],
  ['Stenosis after intubation or tracheostomy', 'X', 'Either a thin web like a diaphragm, or a longer, thick, distorted scar.', 'Record diameter, length, and distance from the cords and carina. Web and complex types are treated differently.', ['pits', 'cao']],
  ['Tracheobronchomalacia', 'S', 'The cartilage is soft and the walls fall in during expiration or cough.', 'A narrowing of 50% or more is the usual cut-off, but some healthy people reach it. Judge it with symptoms, under light sedation.', ['lac', 'mar']],
  ['Excessive dynamic airway collapse', 'S', 'The back membrane bulges forward in expiration while the cartilage keeps its shape.', 'Often seen with COPD or asthma. Separate it from true malacia.', ['mar', 'lac']],
  ['Saber-sheath trachea', 'S', 'The trachea is narrow from side to side and deep from front to back.', 'Strongly linked to COPD, more so when it is severe.', ['sab']],
  ['Tracheobronchopathia osteochondroplastica', 'S', 'Many hard, whitish nodules on the front and side walls. The back membrane is typically spared.', 'Benign. The forceps feel bone. It has been mistaken for TB.', ['to']],
  ['Tracheobronchial amyloidosis', 'S', 'Pale or yellowish waxy plaques, nodules or diffuse narrowing. The back wall can be involved.', 'Ask for Congo red staining. It can bleed when biopsied.', ['amy', 'amy2']],
  ['Relapsing polychondritis', 'F', 'Swollen walls, blurred rings and a narrow, collapsing lumen. The back membrane is spared.', 'Look for ear, nose and joint disease. Manipulation can worsen the obstruction.', ['rp', 'rp2']],
  ['Granulomatosis with polyangiitis', 'F', 'Red, ulcerated mucosa, inflammatory lumps, later scars and narrowing.', 'In one series, 59% of patients who had bronchoscopy showed airway disease. Biopsy helped in about half.', ['gpa', 'gpa2']],
  ['Tracheobronchomegaly (Mounier-Kuhn)', 'S', 'A very wide trachea and main bronchi, with pouches between the rings and weak cough.', 'Think of it in recurrent infection and bronchiectasis.', ['mk']],
  ['Tracheal diverticulum', 'N', 'A small opening or pouch, usually on the right side of the back wall near the top of the chest.', 'Usually an incidental finding. Do not enter or suction it hard.', ['woo']],
  ['Tracheal tumour', 'T', 'Squamous carcinoma: irregular and ulcerated. Adenoid cystic carcinoma: smoother, spreading under the mucosa.', 'Measure its length and distance from cords and carina for the surgeon. Plan for bleeding and obstruction before biopsy.', ['ttu', 'cao']],
  ['Tracheo-oesophageal fistula', 'S', 'A hole in the back wall, with bubbles, saliva or food coming through.', 'Think of prolonged intubation, oesophageal cancer or trauma. Cough on drinking is the clue.', ['tef']],
  ['Tracheal or bronchial tear', 'X', 'A split, usually along the back membrane, sometimes with fat or the oesophagus visible.', 'Look for neck or chest wall emphysema. Do not blow in gas or push on. Call thoracic surgery.', ['tbi'], 'Emergency']]],
 ['Carina and main bronchi', 'carina', [
  ['Wide, blunt carina', 'T', 'The sharp edge becomes broad and moves less.', 'Suggests enlarged subcarinal nodes. Check the CT and sample station 7 by EBUS or needle aspiration.', ['ind', 'ers26']],
  ['Compression from outside', 'T', 'The wall is pushed in but the mucosa over it looks normal.', 'Think of nodes, tumour, aneurysm or goitre. Forceps will miss it, so use needle aspiration guided by EBUS. Exclude a vessel first.', ['cao', 'mar'], 'Exclude a vessel'],
  ['Lung cancer in the lumen', 'T', 'An irregular, whitish or red mass, often necrotic and bleeding.', 'At least 5 biopsies, plus brushings and washings. Add needle aspiration if the surface is necrotic.', ['bts', 'ind']],
  ['Lung cancer under the mucosa', 'T', 'Thick, red, stiff mucosa with lost folds and rings, and a tapered opening.', 'Biopsy may be falsely negative. Add needle aspiration.', ['ind']],
  ['Carcinoid', 'T', 'A smooth, round, red or pink vascular lump, usually in a main or lobar bronchus.', 'In one series biopsy gave the diagnosis in 92%, with moderate bleeding in 25% and severe in 2%. Be ready to control bleeding.', ['carc'], 'May bleed'],
  ['Hamartoma or lipoma', 'T', 'A smooth, round, slow-growing lump, often on a stalk. A lipoma is yellow and soft.', 'Benign, and selected cases can be removed through the scope.', ['ham']],
  ['Metastasis in the bronchus', 'T', 'Looks like primary lung cancer. Melanoma can be black.', 'Ask about previous cancer. Tell the pathologist so the right stains are done.', ['ebm', 'mel']],
  ['Foreign body', 'X', 'The object itself, or only pus and red granulation tissue around it.', 'Think of it in pneumonia that does not clear or a collapsed segment. Have the right grasping tools and a plan for a lost object.', ['fb']],
  ['Granulation tissue', 'X', 'Bright red, soft, easily bleeding tissue near a stent, tube tip, suture or foreign body.', 'Find the cause beneath it. It can look like tumour, so biopsy if in doubt.', ['ltx', 'fb']]]],
 ['Lobar and segmental bronchi', 'lobes', [
  ['Endobronchial tuberculosis', 'I', 'Seven types: actively caseating (white cheesy material on red swollen mucosa), oedematous-hyperaemic, fibrostenotic, tumorous, granular, ulcerative, and non-specific bronchitic.', 'Send smear, culture or PCR, and biopsy. Scarring is common: 22 of 34 caseating cases became stenotic, mostly within 3 months, so follow up.', ['tb', 'tb2'], 'Airborne risk'],
  ['Hydatid cyst membrane', 'I', 'A white, smooth or gelatinous membrane bulging into a bronchus. It can mimic a tumour.', 'Endemic in Iraq and the Middle East, so think of it early. Membrane was seen in about one in five patients in a Turkish series, mostly with a ruptured cyst. Avoid puncturing an intact cyst: spillage can cause anaphylaxis and spread.', ['hyd', 'hyd2'], 'Do not puncture'],
  ['Anthracosis and anthracofibrosis', 'F', 'Blue-black patches in the mucosa. With fibrosis, the bronchus is also narrowed or distorted, often in several places.', 'Linked to smoke from biomass fuel. Test for TB: it was found in 39% with anthracosis against 27% without.', ['anth', 'anth2']],
  ['Sarcoidosis', 'F', 'Redness, small nodules, plaques or a cobblestone surface. The mucosa can also look normal.', 'Take mucosal biopsies. In one series they were positive in 71%, and the mucosa was abnormal in 55%.', ['sarc', 'bts']],
  ['Dieulafoy lesion', 'B', 'A small, smooth nodule of about 2 to 7 mm, often with a white cap, on normal-looking mucosa.', 'Do not biopsy. In a review of 82 patients who had bronchoscopy, 26 were biopsied; 18 patients had severe bleeding and 10 died. Confirm with EBUS or angiography, then embolise.', ['dieu', 'dieu2'], 'Do not biopsy'],
  ['Broncholith', 'S', 'A hard, whitish or yellow stone in the lumen or stuck in the wall.', 'Usually from old TB or histoplasmosis nodes. Remove it only if it is loose. A fixed stone may be attached to a vessel.', ['lith', 'mar'], 'Do not pull if fixed'],
  ['Mucus plugs of ABPA', 'I', 'Thick, sticky, brown or green plugs that hold the shape of the bronchus.', 'Think of asthma with high total IgE. Send for fungal culture and eosinophils.', ['abpa']],
  ['Plastic bronchitis', 'F', 'Rubbery branching casts that fill the bronchial tree.', 'Remove them, because they can block a whole lung. Look for infection, asthma, lymphatic or heart disease.', ['pb']],
  ['Aspergillus tracheobronchitis', 'I', 'Ulcers, dead tissue and grey-white membranes.', 'Think of lung transplant and other immunosuppression. Biopsy to show invasion. It can be fatal.', ['asp']],
  ['Mucormycosis', 'I', 'Red mucosa, narrowing, and a blocked bronchus with thick white-grey or black dead tissue.', 'Think of diabetes and immunosuppression. It can mimic caseating TB. Send urgent histology, and beware of major bleeding.', ['muc'], 'Urgent'],
  ['Bronchiectasis', 'S', 'Wide openings with pooled pus. The bronchus does not taper.', 'Suction, send for bacteria and mycobacteria, and look for a blocking lesion if only one lobe is affected.', ['mar']]]],
 ['Anywhere in the airway', 'trachea', [
  ['Bronchitis', 'F', 'Redness, swelling, secretions and mucosa that bleeds on touch.', 'Each of the four can be scored 0 to 3 (bronchitis index). Suction trauma looks similar, so judge before you suction.', ['bi']],
  ['Fresh blood or clot', 'B', 'Blood coming from one opening, or a clot filling it.', 'Clear the trachea first, then find the lowest opening that keeps filling, and name it. Do not pull a clot that has stopped the bleeding. Bronchial arteries cause about 90% of life-threatening haemoptysis.', ['hem', 'ind']],
  ['Diffuse alveolar haemorrhage', 'B', 'No focal source. Each portion of lavage comes back bloodier than the last.', 'Send for haemosiderin-laden macrophages (more than 20% supports it), infection and vasculitis tests.', ['dah']],
  ['Alveolar proteinosis', 'F', 'The airways look normal, but lavage is milky and settles on standing.', 'Send for PAS staining, and test for GM-CSF antibodies.', ['pap']],
  ['Smoke inhalation injury', 'X', 'Soot, redness and swelling, then ulcers and sloughing.', 'Grade it 0 to 4 (abbreviated injury score). Grades 3 and 4 carry more pneumonia and ARDS. Watch for upper airway swelling.', ['burn']]]],
 ['After surgery', 'carina', [
  ['Lung transplant anastomosis problems', 'X', 'Narrowing (the most common), pale or black dead mucosa, a gap in the suture line, granulation or collapse.', 'Infection, necrosis and separation usually appear in the first month. Discuss any gap with the transplant team at once.', ['ltx']],
  ['Bronchopleural fistula', 'X', 'A hole at the bronchial stump, often with bubbles or pus.', 'Rare but high mortality, usually with empyema. Keep the affected side down and call thoracic surgery.', ['bpf'], 'Emergency']]],
 ['Normal variants', 'carina', [
  ['Tracheal bronchus', 'N', 'An extra or displaced opening on the right side wall of the trachea, usually within 2 cm of the carina, going to the upper lobe.', 'Usually harmless. A tracheal tube can block it and collapse the right upper lobe.', ['mar', 'gha']],
  ['Left upper lobe branch from the main bronchus', 'N', 'An extra opening in the left main bronchus, just above the upper lobe. The mucosa around it is normal.', 'Follow it to see which segment it supplies. Tell the surgeon, because it changes the level of a resection.', ['shah']],
  ['Left upper lobe and lingula patterns', 'N', 'The apicoposterior bronchus may give two branches instead of three. The lingula may split side by side instead of one above the other.', 'Shah\'s atlas gives about 15% for the two-branch form and 25% for the side by side lingula.', ['shah']],
  ['Accessory cardiac bronchus', 'N', 'An extra opening on the inner wall of the right main bronchus or bronchus intermedius. It may end blindly.', 'Found in 0.08% of patients on CT. It can collect secretions and cause infection or bleeding.', ['gha']],
  ['Subsuperior bronchus (B*)', 'N', 'An extra opening between B6 and the basal segments, facing backwards.', 'Present on the left in 24% of one CT series. On the right, 20% of 270 people on CT, and 40 to 60% in Shah\'s atlas. This simulator has one on the right.', ['maki', 'ying', 'nag', 'shah']],
  ['Upper lobe patterns', 'N', 'Two openings instead of three on the right, or a shared stem for apical and posterior on the left.', 'Reports differ. Three separate right openings: about two thirds in one CT series, 40% in Shah\'s atlas, where a shared apical and anterior stem comes next (24%). The left shared stem is found in 64%.', ['miu', 'zhao', 'shah']],
  ['Middle lobe patterns', 'N', 'Usually lateral and medial openings side by side. Sometimes one above the other, like the lingula, or one large segment that gives off a smaller one.', 'Shah\'s atlas gives about 70% for lateral and medial, and 23% for the upper and lower pattern.', ['shah']],
  ['Right basal patterns', 'N', 'Usually B8 opens on its own, and B9 and B10 share a stem. Sometimes B8 and B9 share the stem instead, or all three open separately.', 'In 270 people on CT: 80% B8 alone with B9 and B10 together, 15% B8 and B9 together, 4% three openings. This simulator has the common pattern.', ['nag']],
  ['Separate left B7', 'N', 'A medial basal bronchus of its own on the left.', 'Found in 7.9%. In most people it joins LB8.', ['maki']]]]
];
{
const $ = i => document.getElementById(i), mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, KEY = 'bronch-guide-v1';
const link = (k, g) => { const [n, d] = SRC[k], t = g ? n + ' (' + g + ')' : n; if (!d) return mk('i', 'nos', t); const a = mk('a', '', t); a.href = d.startsWith('http') ? d : 'https://doi.org/' + d; a.target = '_blank'; a.rel = 'noopener'; return a; };
const srcs = l => { const s = mk('span', 'src'); l.forEach((q, i) => { if (i) s.append(', '); s.append(Array.isArray(q) ? link(q[0], q[1]) : link(q)); }); return s; };
let ticks = {}; try { ticks = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { }
const all = STEPS.flatMap(p => p[1]), count = () => { const n = all.filter(s => ticks[s.id]).length; $('g-n').textContent = n + ' of ' + all.length + ' steps reviewed'; $('g-bar').style.width = 100 * n / all.length + '%'; };
/* open-access photographs: [file, credit, licence, link, what it shows] */
const PH = {
  'Stenosis after intubation or tracheostomy': ['stenosis', 'Onorati 2022', 'CC BY', '10.3389/fsurg.2022.874077', 'Tracheal stenosis after tracheostomy'],
  'Anthracosis and anthracofibrosis': ['anthra', 'Li 2025', 'CC BY', '10.3389/fmed.2025.1603922', 'Black pigment with severe narrowing, right lower lobe'],
  'Hamartoma or lipoma': ['lipoma', 'Piao 2026', 'CC BY', '10.3389/fmed.2026.1931137', 'Tracheal lipoma seen through a rigid scope'],
  'Foreign body': ['foreign', 'Lu 2025', 'CC BY', '10.3389/fmed.2025.1600828', 'Large foreign body caught with a snare'],
  'Tracheobronchial amyloidosis': ['amyloid', 'Zhou 2026', 'CC BY', '10.3389/fmed.2026.1972108', 'Thick waxy mucosa with vessels, right upper lobe'],
  'Mucormycosis': ['mucor', 'Chen 2024', 'CC BY 4.0', '10.3389/fcimb.2024.1366472', 'Dead mucosa and granulation in the trachea'],
  'Lung cancer in the lumen': ['cancer', 'J. Heuser, Wikimedia Commons', 'CC BY 2.5', 'https://commons.wikimedia.org/wiki/File:Lung_cancer_in_L._Bronchus_-_bronchoscopic_view.png', 'Lung cancer in the left bronchus (arrows)'],
  'Tracheobronchomalacia': ['malacia', 'Kamran and Jennings, Wikimedia Commons', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tracheomalacia.jpg', 'Tracheomalacia, three views']
};
/* where to find a photograph of the same thing in P. Shah, Atlas of Flexible Bronchoscopy (Hodder Arnold 2012): [figures, printed pages] */
const ATLAS = { 'Vocal cord palsy': ['9.1b', '158'], 'Nodules, polyp, cyst, Reinke oedema': ['9.1c', '158'], 'Laryngeal candidiasis': ['9.1a', '158'], 'Laryngeal carcinoma': ['9.1d', '158'], 'Stenosis after intubation or tracheostomy': ['9.2b (web)', '159'], 'Tracheal tumour': ['9.2c to 9.2e', '159'], 'Tracheo-oesophageal fistula': ['9.2f', '159'], 'Tracheobronchopathia osteochondroplastica': ['9.2g to 9.2i', '159'], 'Saber-sheath trachea': ['9.2j', '159'], 'Tracheobronchial amyloidosis': ['9.1e, 9.2k, 9.3e', '158 to 160'], 'Wide, blunt carina': ['9.3c, 9.3d', '160'], 'Compression from outside': ['9.4i to 9.4k', '161'], 'Lung cancer in the lumen': ['9.4a, 9.4f, 9.4g', '161'], 'Lung cancer under the mucosa': ['9.4b, 9.4c, 9.4h', '161'], 'Metastasis in the bronchus': ['9.3a, 9.6a to 9.6h', '160, 162'], 'Foreign body': ['9.7k, 9.7l', '163'], 'Granulation tissue': ['9.7j', '163'], 'Endobronchial tuberculosis': ['9.7b, 9.7c', '163'], 'Anthracosis and anthracofibrosis': ['9.7d', '163'], 'Sarcoidosis': ['9.7a', '163'], 'Mucus plugs of ABPA': ['9.7f, 9.7g', '163'], 'Tracheal bronchus': ['3.2g to 3.2j', '32'], 'Upper lobe patterns': ['3.5c to 3.5i', '37, 38'], 'Middle lobe patterns': ['3.7e, 3.7f', '41'], 'Left upper lobe branch from the main bronchus': ['3.9h to 3.9j', '47'], 'Left upper lobe and lingula patterns': ['3.10c to 3.11d', '48, 49'], 'Subsuperior bronchus (B*)': ['3.8j, 3.8n, 3.8o', '43 to 45'] };
const photo = n => { const q = PH[n]; if (!q) return null; const f = mk('figure', 'ph'), i = mk('img'), c = mk('figcaption'), a = mk('a', '', q[1]); i.src = 'ref-' + q[0] + '.jpg'; i.alt = q[4]; i.loading = 'lazy'; a.href = q[3].startsWith('http') ? q[3] : 'https://doi.org/' + q[3]; a.target = '_blank'; a.rel = 'noopener'; c.append(mk('b', '', 'Real photo. '), q[4] + '. ', a, ', ' + q[2] + ', cropped.'); f.append(i, c); return [f]; };
window.SIM = { srcs, photo, ATLAS }; const go = g => SIM.enter && SIM.enter(g);
let num = 0; $('g-list').replaceChildren(...STEPS.map(([ph, st]) => { const s = mk('section'); s.append(mk('h3', '', ph)); for (const q of st) { const d = mk('details', 'step'), h = mk('summary'), b = mk('b', '', String(++num)); h.append(b, mk('span', '', q.t)); d.append(h); if (ticks[q.id]) d.classList.add('ok'); const u = mk('ul'); for (const [t, ...r] of q.l) { const li = mk('li', '', t + ' '); li.append(srcs(r)); u.append(li); } d.append(u);
    if (q.tab) { const w = mk('div', 'scroll'), t = mk('table'); q.tab.forEach((r, i) => { const tr = mk('tr'); r.forEach((c, j) => { const e = mk(i && j ? 'td' : 'th', j ? '' : 'name', c); if (i && j) e.dataset.l = q.tab[0][j]; tr.append(e); }); t.append(tr); }); w.append(t); d.append(w); for (const [t, ...r] of q.tn) { const p = mk('p', 'note', t + ' '); p.append(srcs(r)); d.append(p); } }
    const row = mk('div', 'row'), c = mk('button', '', ticks[q.id] ? 'Reviewed ✓' : 'Mark as reviewed'); c.id = 'gt-' + q.id; c.setAttribute('aria-pressed', !!ticks[q.id]); c.onclick = () => { ticks[q.id] = !ticks[q.id]; try { localStorage.setItem(KEY, JSON.stringify(ticks)); } catch { } d.classList.toggle('ok', ticks[q.id]); c.setAttribute('aria-pressed', ticks[q.id]); c.textContent = ticks[q.id] ? 'Reviewed ✓' : 'Mark as reviewed'; count(); }; row.append(c);
    if (q.go) { const p = mk('button', 'go', q.go === 'exam' ? 'Practise the full exam' : 'Practise this'); p.onclick = () => go(q.go); row.append(p); } d.append(row); s.append(d); } return s; })); count();
$('g-diff').replaceChildren(...DIFFER.map(([n, t, ...r]) => { const li = mk('li'); li.append(mk('b', '', n + ': '), t + ' ', srcs(r)); return li; }));
const TAG = { T: 'Tumour', I: 'Infection', F: 'Inflammation', S: 'Structure', B: 'Bleeding', X: 'Foreign body, injury', N: 'Normal variant' }; let tag = '';
$('f-tags').replaceChildren(...[['', 'All'], ['*', 'In the scope'], ['+', 'With a real photo'], ['@', 'In the atlas'], ...Object.entries(TAG)].map(([k, n]) => { const b = mk('button', '', n); b.setAttribute('aria-pressed', k === tag); b.onclick = () => { tag = k;[...$('f-tags').children].forEach(x => x.setAttribute('aria-pressed', x === b)); filt(); }; return b; }));
const items = []; $('f-list').replaceChildren(...FIND.map(([site, at, l]) => { const s = mk('section'), h = mk('div', 'fh'), j = mk('button', '', 'Go there in the scope'); j.onclick = () => go(at); h.append(mk('h3', '', site), j); s.append(h); s.items = l.map(([n, tg, see, act, r, warn]) => { const a = mk('article'), t = mk('h4', '', n); if (warn) t.append(mk('em', '', warn)); a.append(t); const p = mk('p', '', see), q = mk('p', 'act', act + ' '); q.append(srcs(r)); a.append(p, q); const pf = photo(n); if (pf) a.append(...pf); if (ATLAS[n]) { a.at = 1; a.append(mk('p', 'atl', "Compare with Shah's atlas (2012): Fig. " + ATLAS[n][0] + ', p. ' + ATLAS[n][1])); } const cs = Object.keys(CASE).find(k => CASE[k].f === n); if (cs) { const b = mk('button', 'seeit', 'See it in the scope'); b.onclick = () => window.SIM.view && SIM.view(cs); a.append(b); } a.k = tg; a.site = FIND.findIndex(z => z[0] === site); a.cs = cs; a.q = (site + ' ' + n + ' ' + TAG[tg] + ' ' + see + ' ' + act).toLowerCase(); s.append(a); items.push(a); return a; }); return s; }));
{ /* the same choices as one menu, plus the place, for a phone */ const f = $('f-sel'), o = (v, t) => { const e = mk('option', '', t); e.value = v; return e; }, g = (n, l) => { const e = mk('optgroup'); e.label = n; e.append(...l.map(q => o(...q))); return e; }; f.append(o('', 'All findings'), g('Show only', [['*', 'In the scope'], ['+', 'With a real photo'], ['@', 'In the atlas']]), g('Place', FIND.map(([s], i) => ['#' + i, s])), g('Type', Object.entries(TAG))); f.onchange = () => { tag = f.value; [...$('f-tags').children].forEach(x => x.setAttribute('aria-pressed', false)); filt(); }; }
const filt = () => { const w = $('f-q').value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0; for (const a of items) { const on = !!(!tag || (tag[0] === '#' ? a.site === +tag.slice(1) : tag === '*' ? a.cs : tag === '+' ? a.querySelector('figure') : tag === '@' ? a.at : a.k === tag)) && w.every(x => a.q.includes(x)); a.hidden = !on; n += on; } for (const s of $('f-list').children) s.hidden = s.items.every(a => a.hidden); $('f-n').textContent = n ? n + ' findings' : 'Nothing matches. Try another word, or choose All.'; window.BOOK_first && BOOK_first(); }; $('f-q').oninput = filt; filt();
}
