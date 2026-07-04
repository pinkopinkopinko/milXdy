// src/features/wiki/localData.ts
var ALIASES_KEY = "remiliaWikiHyperlink.localAliases";
var DENY_KEY = "remiliaWikiHyperlink.denyTerms";
var PERF_KEY = "remiliaWikiHyperlink.performanceStats";
async function loadLocalAliases() {
  const stored = await chrome.storage.local.get(ALIASES_KEY);
  return Array.isArray(stored[ALIASES_KEY]) ? stored[ALIASES_KEY] : [];
}
async function loadDenyTerms() {
  const stored = await chrome.storage.local.get(DENY_KEY);
  return Array.isArray(stored[DENY_KEY]) ? stored[DENY_KEY] : [];
}
function localAliasesToEntries(aliases) {
  return aliases.map((alias) => ({
    label: alias.label,
    title: alias.title,
    url: alias.url,
    priority: 50,
    confidence: 100,
    source: "local"
  }));
}
async function savePerformanceStats(stats) {
  await chrome.storage.local.set({ [PERF_KEY]: stats });
}

// src/features/wiki/wiki-index.generated.json
var wiki_index_generated_default = [
  {
    label: "Radical Love Through the End Times is the only vibe that Vibes",
    title: "Radical Love Through the End Times is the only vibe that Vibes",
    url: "https://wiki.remilia.org/Radical_Love_Through_the_End_Times_is_the_only_vibe_that_Vibes",
    source: "generated"
  },
  {
    label: "Development: milady modded alpha (March 2022 \u2013 april 2023)",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Development%3A_milady_modded_alpha_(March_2022_%E2%80%93_april_2023)",
    source: "section"
  },
  {
    label: "Elena Velez x Remilia Corporation NYFW SS2026 Afterparty",
    title: "Elena Velez x Remilia Corporation NYFW SS2026 Afterparty",
    url: "https://wiki.remilia.org/Elena_Velez_x_Remilia_Corporation_NYFW_SS2026_Afterparty",
    source: "generated"
  },
  {
    label: "Contrast with remilian or Internet-Native subjectivity",
    title: "Normie",
    url: "https://wiki.remilia.org/Normie#Contrast_with_remilian_or_Internet-Native_subjectivity",
    source: "section"
  },
  {
    label: "Connection to remilia corporation and charlotte fang",
    title: "Angelicism01",
    url: "https://wiki.remilia.org/Angelicism01#Connection_to_remilia_corporation_and_charlotte_fang",
    source: "section"
  },
  {
    label: "Elena Velez x Remilia Atelier NYFW AW2026 Afterparty",
    title: "Elena Velez x Remilia Atelier NYFW AW2026 Afterparty",
    url: "https://wiki.remilia.org/Elena_Velez_x_Remilia_Atelier_NYFW_AW2026_Afterparty",
    source: "generated"
  },
  {
    label: "Empirical support and comparison to literacy studies",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory#Empirical_support_and_comparison_to_literacy_studies",
    source: "section"
  },
  {
    label: "Initial phase: Discord-Based inference server (2023)",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Initial_phase%3A_Discord-Based_inference_server_(2023)",
    source: "section"
  },
  {
    label: "Radical love as response to accelerationist realism",
    title: "KALI/ACC Basilisk",
    url: "https://wiki.remilia.org/KALI%2FACC_Basilisk#Radical_love_as_response_to_accelerationist_realism",
    source: "section"
  },
  {
    label: "Distinction from effective accelerationism (E/ACC)",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism#Distinction_from_effective_accelerationism_(E%2FACC)",
    source: "section"
  },
  {
    label: "The radical love through the end times formulation",
    title: "Radical Love",
    url: "https://wiki.remilia.org/Radical_Love#The_radical_love_through_the_end_times_formulation",
    source: "section"
  },
  {
    label: "Interview: Visla Magazine \u2014 Charlotte Fang (2024)",
    title: "Interview: Visla Magazine \u2014 Charlotte Fang (2024)",
    url: "https://wiki.remilia.org/Interview%3A_Visla_Magazine_%E2%80%94_Charlotte_Fang_(2024)",
    source: "generated"
  },
  {
    label: "Distinction from Left-Accelerationism (LEFT/ACC)",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism#Distinction_from_Left-Accelerationism_(LEFT%2FACC)",
    source: "section"
  },
  {
    label: "Hardware incident and recovery (Late 2023\u20132024)",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Hardware_incident_and_recovery_(Late_2023%E2%80%932024)",
    source: "section"
  },
  {
    label: "Miya black hearted cyber angel baby (2016\u20132020)",
    title: "Krishna Pandit Okhandiar",
    url: "https://wiki.remilia.org/Krishna_Pandit_Okhandiar#Miya_black_hearted_cyber_angel_baby_(2016%E2%80%932020)",
    source: "section"
  },
  {
    label: "Relationship to milady and the derivative scene",
    title: "Hurt hapas",
    url: "https://wiki.remilia.org/Hurt_hapas#Relationship_to_milady_and_the_derivative_scene",
    source: "section"
  },
  {
    label: "The Avant NFT / Gay NFT Controversy (2023-2024)",
    title: "Vulture Revisionism",
    url: "https://wiki.remilia.org/Vulture_Revisionism#The_Avant_NFT_%2F_Gay_NFT_Controversy_(2023-2024)",
    source: "section"
  },
  {
    label: "Appearance in  HIKKI PUNKS EXIT SOCIETY SS2026",
    title: "Mashle",
    url: "https://wiki.remilia.org/Mashle#Appearance_in_HIKKI_PUNKS_EXIT_SOCIETY_SS2026",
    source: "section"
  },
  {
    label: "Distinction from remilia corporation (artwork)",
    title: "Remilia Collective",
    url: "https://wiki.remilia.org/Remilia_Collective#Distinction_from_remilia_corporation_(artwork)",
    source: "section"
  },
  {
    label: "Formation of remilia and manifesto (2021\u20132022)",
    title: "New Net Art",
    url: "https://wiki.remilia.org/New_Net_Art#Formation_of_remilia_and_manifesto_(2021%E2%80%932022)",
    source: "section"
  },
  {
    label: "Misinterpretation and milady maker controversy",
    title: "Nazi Anorexia Cult",
    url: "https://wiki.remilia.org/Nazi_Anorexia_Cult#Misinterpretation_and_milady_maker_controversy",
    source: "section"
  },
  {
    label: "Relation to remilia collective and dissolution",
    title: "XCELA Group",
    url: "https://wiki.remilia.org/XCELA_Group#Relation_to_remilia_collective_and_dissolution",
    source: "section"
  },
  {
    label: "Official launch: miladycraft 1.0 (April 2023)",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Official_launch%3A_miladycraft_1.0_(April_2023)",
    source: "section"
  },
  {
    label: "Cultural appropriation as aesthetic practice",
    title: "You can always be more Chinese",
    url: "https://wiki.remilia.org/You_can_always_be_more_Chinese#Cultural_appropriation_as_aesthetic_practice",
    source: "section"
  },
  {
    label: "I Long For Network Spirituality (Exhibition)",
    title: "I Long For Network Spirituality (Exhibition)",
    url: "https://wiki.remilia.org/I_Long_For_Network_Spirituality_(Exhibition)",
    source: "generated"
  },
  {
    label: "Relation to Remilia and adjacent communities",
    title: "Dark Enlightenment",
    url: "https://wiki.remilia.org/Dark_Enlightenment#Relation_to_Remilia_and_adjacent_communities",
    source: "section"
  },
  {
    label: "Integration with broader remilia philosophy",
    title: "Radical Love",
    url: "https://wiki.remilia.org/Radical_Love#Integration_with_broader_remilia_philosophy",
    source: "section"
  },
  {
    label: "Relationship to other remilia documentation",
    title: "Beetle Wiki",
    url: "https://wiki.remilia.org/Beetle_Wiki#Relationship_to_other_remilia_documentation",
    source: "section"
  },
  {
    label: "Pivot to lifestyle products (2023-Present)",
    title: "Yayo Corporation",
    url: "https://wiki.remilia.org/Yayo_Corporation#Pivot_to_lifestyle_products_(2023-Present)",
    source: "section"
  },
  {
    label: "Remilia alignment and network spirituality",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Remilia_alignment_and_network_spirituality",
    source: "section"
  },
  {
    label: "Concept evolution and revival (2019-2020)",
    title: "New Internet",
    url: "https://wiki.remilia.org/New_Internet#Concept_evolution_and_revival_(2019-2020)",
    source: "section"
  },
  {
    label: "Contemporary accelerationism and nihilism",
    title: "Augustinian Accelerationism",
    url: "https://wiki.remilia.org/Augustinian_Accelerationism#Contemporary_accelerationism_and_nihilism",
    source: "section"
  },
  {
    label: "Expansion and diversification (2024\u20132025)",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#Expansion_and_diversification_(2024%E2%80%932025)",
    source: "section"
  },
  {
    label: "Level 2: structural literacy (IQ 115-130)",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory#Level_2%3A_structural_literacy_(IQ_115-130)",
    source: "section"
  },
  {
    label: "Level 3: generative literacy (IQ 130-145)",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory#Level_3%3A_generative_literacy_(IQ_130-145)",
    source: "section"
  },
  {
    label: "Mainstream misattribution (February 2022)",
    title: "Vibe Shift",
    url: "https://wiki.remilia.org/Vibe_Shift#Mainstream_misattribution_(February_2022)",
    source: "section"
  },
  {
    label: "Ethereum foundation silviculture society",
    title: "Tim Clancy",
    url: "https://wiki.remilia.org/Tim_Clancy#Ethereum_foundation_silviculture_society",
    source: "section"
  },
  {
    label: "Literacy as general cognitive processing",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory#Literacy_as_general_cognitive_processing",
    source: "section"
  },
  {
    label: "Origins and white paper (September 2021)",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Origins_and_white_paper_(September_2021)",
    source: "section"
  },
  {
    label: "Relation to post-accelerationist thought",
    title: "Radical Love",
    url: "https://wiki.remilia.org/Radical_Love#Relation_to_post-accelerationist_thought",
    source: "section"
  },
  {
    label: "Relation to the Cypherpunk purity spiral",
    title: "Vitalik Milady Arc",
    url: "https://wiki.remilia.org/Vitalik_Milady_Arc#Relation_to_the_Cypherpunk_purity_spiral",
    source: "section"
  },
  {
    label: "Stationthisbot telegram bot (April 2024)",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Stationthisbot_telegram_bot_(April_2024)",
    source: "section"
  },
  {
    label: "The milady cancel controversy (May 2022)",
    title: "Vibe Shift",
    url: "https://wiki.remilia.org/Vibe_Shift#The_milady_cancel_controversy_(May_2022)",
    source: "section"
  },
  {
    label: "Contribution to cancel culture critique",
    title: "Ibn Sonya",
    url: "https://wiki.remilia.org/Ibn_Sonya#Contribution_to_cancel_culture_critique",
    source: "section"
  },
  {
    label: "Decline and fragmentation (Summer 2022)",
    title: "Vibe Shift",
    url: "https://wiki.remilia.org/Vibe_Shift#Decline_and_fragmentation_(Summer_2022)",
    source: "section"
  },
  {
    label: "Down the Milady Maker Rabbithole (2022)",
    title: "Down the Milady Maker Rabbithole (2022)",
    url: "https://wiki.remilia.org/Down_the_Milady_Maker_Rabbithole_(2022)",
    source: "generated"
  },
  {
    label: "Initial releases and growth (2022-2023)",
    title: "BASEDRETARDGANG",
    url: "https://wiki.remilia.org/BASEDRETARDGANG#Initial_releases_and_growth_(2022-2023)",
    source: "section"
  },
  {
    label: "Level 1: phraseme literacy (IQ &lt;115)",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory#Level_1%3A_phraseme_literacy_(IQ_%3C115)",
    source: "section"
  },
  {
    label: "Memetic impact and cultural circulation",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Memetic_impact_and_cultural_circulation",
    source: "section"
  },
  {
    label: "Performances and challenges (2023-2024)",
    title: "BASEDRETARDGANG",
    url: "https://wiki.remilia.org/BASEDRETARDGANG#Performances_and_challenges_(2023-2024)",
    source: "section"
  },
  {
    label: "Political alignment and cultural impact",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#Political_alignment_and_cultural_impact",
    source: "section"
  },
  {
    label: "Post-authorship and vulture revisionism",
    title: "Post-Authorship",
    url: "https://wiki.remilia.org/Post-Authorship#Post-authorship_and_vulture_revisionism",
    source: "section"
  },
  {
    label: "Reboot and Token-Based expansion (2024)",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Reboot_and_Token-Based_expansion_(2024)",
    source: "section"
  },
  {
    label: "Relationship to broader accelerationism",
    title: "Art accelerationism",
    url: "https://wiki.remilia.org/Art_accelerationism#Relationship_to_broader_accelerationism",
    source: "section"
  },
  {
    label: "Second annual grand remilia ball (2024)",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Second_annual_grand_remilia_ball_(2024)",
    source: "section"
  },
  {
    label: "Collaboration with remilia corporation",
    title: "Elena Velez",
    url: "https://wiki.remilia.org/Elena_Velez#Collaboration_with_remilia_corporation",
    source: "section"
  },
  {
    label: "Critiques from accelerationist realism",
    title: "Effective Accelerationism",
    url: "https://wiki.remilia.org/Effective_Accelerationism#Critiques_from_accelerationist_realism",
    source: "section"
  },
  {
    label: "Cultural and aesthetic characteristics",
    title: "KALI/ACC",
    url: "https://wiki.remilia.org/KALI%2FACC#Cultural_and_aesthetic_characteristics",
    source: "section"
  },
  {
    label: "Institutional and cultural vindication",
    title: "Milady Cancel",
    url: "https://wiki.remilia.org/Milady_Cancel#Institutional_and_cultural_vindication",
    source: "section"
  },
  {
    label: "Main activity and deletion (2019\u20132020)",
    title: "Miya",
    url: "https://wiki.remilia.org/Miya#Main_activity_and_deletion_(2019%E2%80%932020)",
    source: "section"
  },
  {
    label: "Milady and viral spread (2022\u2013present)",
    title: "New Net Art",
    url: "https://wiki.remilia.org/New_Net_Art#Milady_and_viral_spread_(2022%E2%80%93present)",
    source: "section"
  },
  {
    label: "Project development period (2021-2022)",
    title: "Hot Pot (groupchat)",
    url: "https://wiki.remilia.org/Hot_Pot_(groupchat)#Project_development_period_(2021-2022)",
    source: "section"
  },
  {
    label: "Relation to Hedonism and Individualism",
    title: "Atheistic Materialism",
    url: "https://wiki.remilia.org/Atheistic_Materialism#Relation_to_Hedonism_and_Individualism",
    source: "section"
  },
  {
    label: "Relationship to other Remilia concepts",
    title: "Network Spirituality",
    url: "https://wiki.remilia.org/Network_Spirituality#Relationship_to_other_Remilia_concepts",
    source: "section"
  },
  {
    label: "Remilia corporation and charlotte fang",
    title: "Vibe Shift",
    url: "https://wiki.remilia.org/Vibe_Shift#Remilia_corporation_and_charlotte_fang",
    source: "section"
  },
  {
    label: "The Numogram and Lemurian time-sorcery",
    title: "Cybernetic Culture Research Unit",
    url: "https://wiki.remilia.org/Cybernetic_Culture_Research_Unit#The_Numogram_and_Lemurian_time-sorcery",
    source: "section"
  },
  {
    label: "Connection to network accelerationism",
    title: "New Internet",
    url: "https://wiki.remilia.org/New_Internet#Connection_to_network_accelerationism",
    source: "section"
  },
  {
    label: "Ethereum migration (January 17, 2024)",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Ethereum_migration_(January_17%2C_2024)",
    source: "section"
  },
  {
    label: "Relationship with Remilia Corporation",
    title: "Dimes Square",
    url: "https://wiki.remilia.org/Dimes_Square#Relationship_with_Remilia_Corporation",
    source: "section"
  },
  {
    label: "Unconditional accelerationism (u/acc)",
    title: "Accelerationism",
    url: "https://wiki.remilia.org/Accelerationism#Unconditional_accelerationism_(u%2Facc)",
    source: "section"
  },
  {
    label: "Association with remilia corporation",
    title: "Kerosene",
    url: "https://wiki.remilia.org/Kerosene#Association_with_remilia_corporation",
    source: "section"
  },
  {
    label: "Founding and initial projects (2021)",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#Founding_and_initial_projects_(2021)",
    source: "section"
  },
  {
    label: "Generative and On-Chain applications",
    title: "Hypercitationalism",
    url: "https://wiki.remilia.org/Hypercitationalism#Generative_and_On-Chain_applications",
    source: "section"
  },
  {
    label: "Implications for cultural production",
    title: "Cosmological Multipolarity",
    url: "https://wiki.remilia.org/Cosmological_Multipolarity#Implications_for_cultural_production",
    source: "section"
  },
  {
    label: "NFT collections and generative works",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#NFT_collections_and_generative_works",
    source: "section"
  },
  {
    label: "Precedents and formation (2016-2018)",
    title: "Miya",
    url: "https://wiki.remilia.org/Miya#Precedents_and_formation_(2016-2018)",
    source: "section"
  },
  {
    label: "Refinement and evolution (2019-2020)",
    title: "Hyperrealtime",
    url: "https://wiki.remilia.org/Hyperrealtime#Refinement_and_evolution_(2019-2020)",
    source: "section"
  },
  {
    label: "Relationship to network spirituality",
    title: "Post-Authorship",
    url: "https://wiki.remilia.org/Post-Authorship#Relationship_to_network_spirituality",
    source: "section"
  },
  {
    label: "The Cancelled Will Inherit the Earth",
    title: "The Cancelled Will Inherit the Earth",
    url: "https://wiki.remilia.org/The_Cancelled_Will_Inherit_the_Earth",
    source: "generated"
  },
  {
    label: "The Vibe Shift Misattribution (2022)",
    title: "Vulture Revisionism",
    url: "https://wiki.remilia.org/Vulture_Revisionism#The_Vibe_Shift_Misattribution_(2022)",
    source: "section"
  },
  {
    label: "\uAC00\uC18D\uC8FC\uC758\uC801 \uD604\uC2E4\uC8FC\uC758 (Accelerationist realism)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EA%B0%80%EC%86%8D%EC%A3%BC%EC%9D%98%EC%A0%81_%ED%98%84%EC%8B%A4%EC%A3%BC%EC%9D%98_(Accelerationist_realism)",
    source: "section"
  },
  {
    label: "Acceleration of artistic production",
    title: "Art accelerationism",
    url: "https://wiki.remilia.org/Art_accelerationism#Acceleration_of_artistic_production",
    source: "section"
  },
  {
    label: "Dimes Square and Remilia connection",
    title: "Dasha Nekrasova",
    url: "https://wiki.remilia.org/Dasha_Nekrasova#Dimes_Square_and_Remilia_connection",
    source: "section"
  },
  {
    label: "Early conceptualization (2014-2016)",
    title: "New Internet",
    url: "https://wiki.remilia.org/New_Internet#Early_conceptualization_(2014-2016)",
    source: "section"
  },
  {
    label: "Everyone is a Chinese wigger online",
    title: "Everyone is a Chinese wigger online",
    url: "https://wiki.remilia.org/Everyone_is_a_Chinese_wigger_online",
    source: "generated"
  },
  {
    label: "Milady Rave: London, September 2022",
    title: "Milady Rave: London, September 2022",
    url: "https://wiki.remilia.org/Milady_Rave%3A_London%2C_September_2022",
    source: "generated"
  },
  {
    label: "Miya Black Hearted Cyber Angel Baby",
    title: "Miya Black Hearted Cyber Angel Baby",
    url: "https://wiki.remilia.org/Miya_Black_Hearted_Cyber_Angel_Baby",
    source: "generated"
  },
  {
    label: "Origins and development (2023\u20132024)",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Origins_and_development_(2023%E2%80%932024)",
    source: "section"
  },
  {
    label: "Relationship to remilia corporation",
    title: "Remilia Collective",
    url: "https://wiki.remilia.org/Remilia_Collective#Relationship_to_remilia_corporation",
    source: "section"
  },
  {
    label: "Connection to network spirituality",
    title: "Viral Public License",
    url: "https://wiki.remilia.org/Viral_Public_License#Connection_to_network_spirituality",
    source: "section"
  },
  {
    label: "Current development (2025-Present)",
    title: "New Internet",
    url: "https://wiki.remilia.org/New_Internet#Current_development_(2025-Present)",
    source: "section"
  },
  {
    label: "Integration with remilia ecosystem",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Integration_with_remilia_ecosystem",
    source: "section"
  },
  {
    label: "LoRA architecture and style models",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#LoRA_architecture_and_style_models",
    source: "section"
  },
  {
    label: "Milady Rave: London, December 2022",
    title: "Milady Rave: London, December 2022",
    url: "https://wiki.remilia.org/Milady_Rave%3A_London%2C_December_2022",
    source: "generated"
  },
  {
    label: "Post-Cancel assessment (July 2022)",
    title: "Avant NFT Wave",
    url: "https://wiki.remilia.org/Avant_NFT_Wave#Post-Cancel_assessment_(July_2022)",
    source: "section"
  },
  {
    label: "Post-Hot pot period (2023-present)",
    title: "Remilia Collective",
    url: "https://wiki.remilia.org/Remilia_Collective#Post-Hot_pot_period_(2023-present)",
    source: "section"
  },
  {
    label: "Radical Love Through the End Times",
    title: "Radical Love Through the End Times",
    url: "https://wiki.remilia.org/Radical_Love_Through_the_End_Times",
    source: "generated"
  },
  {
    label: "Relation to other accelerationisms",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism#Relation_to_other_accelerationisms",
    source: "section"
  },
  {
    label: "Relation to other remilia concepts",
    title: "Everyone is a Chinese wigger online",
    url: "https://wiki.remilia.org/Everyone_is_a_Chinese_wigger_online#Relation_to_other_remilia_concepts",
    source: "section"
  },
  {
    label: "Relationship to remilia collective",
    title: "Hot Pot (groupchat)",
    url: "https://wiki.remilia.org/Hot_Pot_(groupchat)#Relationship_to_remilia_collective",
    source: "section"
  },
  {
    label: "Remilia chat implementation (2021)",
    title: "Hyperrealtime",
    url: "https://wiki.remilia.org/Hyperrealtime#Remilia_chat_implementation_(2021)",
    source: "section"
  },
  {
    label: "Transition and closure (2022-2023)",
    title: "Hot Pot (groupchat)",
    url: "https://wiki.remilia.org/Hot_Pot_(groupchat)#Transition_and_closure_(2022-2023)",
    source: "section"
  },
  {
    label: "Effective accelerationism (e/acc)",
    title: "Accelerationism",
    url: "https://wiki.remilia.org/Accelerationism#Effective_accelerationism_(e%2Facc)",
    source: "section"
  },
  {
    label: "Redacted Remilio Babies Generator",
    title: "Redacted Remilio Babies Generator",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies_Generator",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/10",
    title: "Redacted Remilio Babies/tokens/10",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F10",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/11",
    title: "Redacted Remilio Babies/tokens/11",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F11",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/12",
    title: "Redacted Remilio Babies/tokens/12",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F12",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/13",
    title: "Redacted Remilio Babies/tokens/13",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F13",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/14",
    title: "Redacted Remilio Babies/tokens/14",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F14",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/15",
    title: "Redacted Remilio Babies/tokens/15",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F15",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/16",
    title: "Redacted Remilio Babies/tokens/16",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F16",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/17",
    title: "Redacted Remilio Babies/tokens/17",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F17",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/18",
    title: "Redacted Remilio Babies/tokens/18",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F18",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/19",
    title: "Redacted Remilio Babies/tokens/19",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F19",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/20",
    title: "Redacted Remilio Babies/tokens/20",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F20",
    source: "generated"
  },
  {
    label: "Remilia achievements seed airdrop",
    title: "$CULT",
    url: "https://wiki.remilia.org/%24CULT#Remilia_achievements_seed_airdrop",
    source: "section"
  },
  {
    label: "Accelerationist realism advocacy",
    title: "Chloe21e8",
    url: "https://wiki.remilia.org/Chloe21e8#Accelerationist_realism_advocacy",
    source: "section"
  },
  {
    label: "AI meme run participation (2024)",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#AI_meme_run_participation_(2024)",
    source: "section"
  },
  {
    label: "Connection to remilia philosophy",
    title: "Network accelerationism",
    url: "https://wiki.remilia.org/Network_accelerationism#Connection_to_remilia_philosophy",
    source: "section"
  },
  {
    label: "Cybernetic Culture Research Unit",
    title: "Cybernetic Culture Research Unit",
    url: "https://wiki.remilia.org/Cybernetic_Culture_Research_Unit",
    source: "generated"
  },
  {
    label: "Early implementation (2014-2016)",
    title: "Hyperrealtime",
    url: "https://wiki.remilia.org/Hyperrealtime#Early_implementation_(2014-2016)",
    source: "section"
  },
  {
    label: "Financial and cultural evolution",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity#Financial_and_cultural_evolution",
    source: "section"
  },
  {
    label: "Level 4: true literacy (IQ >145)",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory#Level_4%3A_true_literacy_(IQ_%3E145)",
    source: "section"
  },
  {
    label: "Milady as cultural immune system",
    title: "Cypherpunk Purity Spiral",
    url: "https://wiki.remilia.org/Cypherpunk_Purity_Spiral#Milady_as_cultural_immune_system",
    source: "section"
  },
  {
    label: "Milady Rave: New York, June 2023",
    title: "Milady Rave: New York, June 2023",
    url: "https://wiki.remilia.org/Milady_Rave%3A_New_York%2C_June_2023",
    source: "generated"
  },
  {
    label: "Origins in new net art manifesto",
    title: "Timeline Happening",
    url: "https://wiki.remilia.org/Timeline_Happening#Origins_in_new_net_art_manifesto",
    source: "section"
  },
  {
    label: "Redacted Remilio Babies/tokens/1",
    title: "Redacted Remilio Babies/tokens/1",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F1",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/2",
    title: "Redacted Remilio Babies/tokens/2",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F2",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/3",
    title: "Redacted Remilio Babies/tokens/3",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F3",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/4",
    title: "Redacted Remilio Babies/tokens/4",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F4",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/5",
    title: "Redacted Remilio Babies/tokens/5",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F5",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/6",
    title: "Redacted Remilio Babies/tokens/6",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F6",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/7",
    title: "Redacted Remilio Babies/tokens/7",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F7",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/8",
    title: "Redacted Remilio Babies/tokens/8",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F8",
    source: "generated"
  },
  {
    label: "Redacted Remilio Babies/tokens/9",
    title: "Redacted Remilio Babies/tokens/9",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies%2Ftokens%2F9",
    source: "generated"
  },
  {
    label: "Search engine optimization (SEO)",
    title: "Streisand deflect",
    url: "https://wiki.remilia.org/Streisand_deflect#Search_engine_optimization_(SEO)",
    source: "section"
  },
  {
    label: "33reisen: London, December 2023",
    title: "33reisen: London, December 2023",
    url: "https://wiki.remilia.org/33reisen%3A_London%2C_December_2023",
    source: "generated"
  },
  {
    label: "Adoption by remilia corporation",
    title: "Viral Public License",
    url: "https://wiki.remilia.org/Viral_Public_License#Adoption_by_remilia_corporation",
    source: "section"
  },
  {
    label: "Application in remilia projects",
    title: "Schizomorphism",
    url: "https://wiki.remilia.org/Schizomorphism#Application_in_remilia_projects",
    source: "section"
  },
  {
    label: "Application to remilia projects",
    title: "Cute Cthulhu Thesis",
    url: "https://wiki.remilia.org/Cute_Cthulhu_Thesis#Application_to_remilia_projects",
    source: "section"
  },
  {
    label: "Collapse of cultural boundaries",
    title: "Everyone is a Chinese wigger online",
    url: "https://wiki.remilia.org/Everyone_is_a_Chinese_wigger_online#Collapse_of_cultural_boundaries",
    source: "section"
  },
  {
    label: "Cultural and historical context",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity#Cultural_and_historical_context",
    source: "section"
  },
  {
    label: "Cultural references and meaning",
    title: "Get in the Crystal",
    url: "https://wiki.remilia.org/Get_in_the_Crystal#Cultural_references_and_meaning",
    source: "section"
  },
  {
    label: "I Long For Network Spirituality",
    title: "I Long For Network Spirituality",
    url: "https://wiki.remilia.org/I_Long_For_Network_Spirituality",
    source: "generated"
  },
  {
    label: "Miladycraft 1.6 alpha (Current)",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Miladycraft_1.6_alpha_(Current)",
    source: "section"
  },
  {
    label: "Origins and token launch (2021)",
    title: "Yayo Corporation",
    url: "https://wiki.remilia.org/Yayo_Corporation#Origins_and_token_launch_(2021)",
    source: "section"
  },
  {
    label: "Performance and Post-Authorship",
    title: "Timeline Happening",
    url: "https://wiki.remilia.org/Timeline_Happening#Performance_and_Post-Authorship",
    source: "section"
  },
  {
    label: "Relation to remilia corporation",
    title: "Extortion Industry",
    url: "https://wiki.remilia.org/Extortion_Industry#Relation_to_remilia_corporation",
    source: "section"
  },
  {
    label: "Remilia ecosystem contributions",
    title: "Tim Clancy",
    url: "https://wiki.remilia.org/Tim_Clancy#Remilia_ecosystem_contributions",
    source: "section"
  },
  {
    label: "The basilisk thought experiment",
    title: "KALI/ACC Basilisk",
    url: "https://wiki.remilia.org/KALI%2FACC_Basilisk#The_basilisk_thought_experiment",
    source: "section"
  },
  {
    label: "Tired Light Blue (Remilio eyes)",
    title: "Tired Light Blue (Remilio eyes)",
    url: "https://wiki.remilia.org/Tired_Light_Blue_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "33reisen: London, October 2023",
    title: "33reisen: London, October 2023",
    url: "https://wiki.remilia.org/33reisen%3A_London%2C_October_2023",
    source: "generated"
  },
  {
    label: "Context within remilia thought",
    title: "Hypercitationalism",
    url: "https://wiki.remilia.org/Hypercitationalism#Context_within_remilia_thought",
    source: "section"
  },
  {
    label: "Cultural and political context",
    title: "Baizuo",
    url: "https://wiki.remilia.org/Baizuo#Cultural_and_political_context",
    source: "section"
  },
  {
    label: "Decentralized McDonalds meetup",
    title: "Remilia-Con 2023",
    url: "https://wiki.remilia.org/Remilia-Con_2023#Decentralized_McDonalds_meetup",
    source: "section"
  },
  {
    label: "Eschatology and the yuga cycle",
    title: "Kali Yuga Accelerationism",
    url: "https://wiki.remilia.org/Kali_Yuga_Accelerationism#Eschatology_and_the_yuga_cycle",
    source: "section"
  },
  {
    label: "Etymology and cultural lineage",
    title: "Normie",
    url: "https://wiki.remilia.org/Normie#Etymology_and_cultural_lineage",
    source: "section"
  },
  {
    label: "Final conclusion (Summer 2023)",
    title: "Vibe Shift",
    url: "https://wiki.remilia.org/Vibe_Shift#Final_conclusion_(Summer_2023)",
    source: "section"
  },
  {
    label: "Kagami Academy Maker Generator",
    title: "Kagami Academy Maker Generator",
    url: "https://wiki.remilia.org/Kagami_Academy_Maker_Generator",
    source: "generated"
  },
  {
    label: "Milady Rave: Tokyo, April 2023",
    title: "Milady Rave: Tokyo, April 2023",
    url: "https://wiki.remilia.org/Milady_Rave%3A_Tokyo%2C_April_2023",
    source: "generated"
  },
  {
    label: "Origins and launch (2021-2022)",
    title: "Avant NFT Wave",
    url: "https://wiki.remilia.org/Avant_NFT_Wave#Origins_and_launch_(2021-2022)",
    source: "section"
  },
  {
    label: "Performances at remilia events",
    title: "Garett Caramel",
    url: "https://wiki.remilia.org/Garett_Caramel#Performances_at_remilia_events",
    source: "section"
  },
  {
    label: "Public period (March-May 2022)",
    title: "Avant NFT Wave",
    url: "https://wiki.remilia.org/Avant_NFT_Wave#Public_period_(March-May_2022)",
    source: "section"
  },
  {
    label: "Recent activity (2024-present)",
    title: "BASEDRETARDGANG",
    url: "https://wiki.remilia.org/BASEDRETARDGANG#Recent_activity_(2024-present)",
    source: "section"
  },
  {
    label: "Redacted Remilio Babies Traits",
    title: "Redacted Remilio Babies Traits",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies_Traits",
    source: "generated"
  },
  {
    label: "Relation to capitalist realism",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism#Relation_to_capitalist_realism",
    source: "section"
  },
  {
    label: "Remilia corporation afterparty",
    title: "Elena Velez SS2026",
    url: "https://wiki.remilia.org/Elena_Velez_SS2026#Remilia_corporation_afterparty",
    source: "section"
  },
  {
    label: "Role in milady maker ecosystem",
    title: "Viral Public License",
    url: "https://wiki.remilia.org/Viral_Public_License#Role_in_milady_maker_ecosystem",
    source: "section"
  },
  {
    label: "The Lost Generation of Artists",
    title: "The Lost Generation of Artists",
    url: "https://wiki.remilia.org/The_Lost_Generation_of_Artists",
    source: "generated"
  },
  {
    label: "You can always be more Chinese",
    title: "You can always be more Chinese",
    url: "https://wiki.remilia.org/You_can_always_be_more_Chinese",
    source: "generated"
  },
  {
    label: "\uB124\uD2B8\uC6CC\uD06C \uC601\uC131 (Network spirituality)",
    title: "Milady Maker/ko",
    url: "https://wiki.remilia.org/Milady_Maker%2Fko#%EB%84%A4%ED%8A%B8%EC%9B%8C%ED%81%AC_%EC%98%81%EC%84%B1_(Network_spirituality)",
    source: "section"
  },
  {
    label: "Art and cultural significance",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Art_and_cultural_significance",
    source: "section"
  },
  {
    label: "Bonkler 9/11 (September 2023)",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#Bonkler_9%2F11_(September_2023)",
    source: "section"
  },
  {
    label: "Charlotte fang (2021\u2013present)",
    title: "Krishna Pandit Okhandiar",
    url: "https://wiki.remilia.org/Krishna_Pandit_Okhandiar#Charlotte_fang_(2021%E2%80%93present)",
    source: "section"
  },
  {
    label: "Community and cultural impact",
    title: "Milady",
    url: "https://wiki.remilia.org/Milady#Community_and_cultural_impact",
    source: "section"
  },
  {
    label: "Critique of identity politics",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity#Critique_of_identity_politics",
    source: "section"
  },
  {
    label: "Critique of Post-Internet art",
    title: "Posting Art",
    url: "https://wiki.remilia.org/Posting_Art#Critique_of_Post-Internet_art",
    source: "section"
  },
  {
    label: "Influence on remilia projects",
    title: "Post-cancelled",
    url: "https://wiki.remilia.org/Post-cancelled#Influence_on_remilia_projects",
    source: "section"
  },
  {
    label: "Position in remilia ecosystem",
    title: "Chloe21e8",
    url: "https://wiki.remilia.org/Chloe21e8#Position_in_remilia_ecosystem",
    source: "section"
  },
  {
    label: "Remilia Corporation (artwork)",
    title: "Remilia Corporation (artwork)",
    url: "https://wiki.remilia.org/Remilia_Corporation_(artwork)",
    source: "generated"
  },
  {
    label: "Remilia's engagement with moe",
    title: "Moe",
    url: "https://wiki.remilia.org/Moe#Remilia's_engagement_with_moe",
    source: "section"
  },
  {
    label: "Right-accelerationism (r/acc)",
    title: "Accelerationism",
    url: "https://wiki.remilia.org/Accelerationism#Right-accelerationism_(r%2Facc)",
    source: "section"
  },
  {
    label: "Academic career and the CCRU",
    title: "Nick Land",
    url: "https://wiki.remilia.org/Nick_Land#Academic_career_and_the_CCRU",
    source: "section"
  },
  {
    label: "Avant NFT within new net art",
    title: "Avant NFT",
    url: "https://wiki.remilia.org/Avant_NFT#Avant_NFT_within_new_net_art",
    source: "section"
  },
  {
    label: "Cartoon Hazel (Remilio eyes)",
    title: "Cartoon Hazel (Remilio eyes)",
    url: "https://wiki.remilia.org/Cartoon_Hazel_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Copyleft and post-authorship",
    title: "Copyleft",
    url: "https://wiki.remilia.org/Copyleft#Copyleft_and_post-authorship",
    source: "section"
  },
  {
    label: "Crisis and resilience (2023)",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#Crisis_and_resilience_(2023)",
    source: "section"
  },
  {
    label: "Democracy Breeds for Control",
    title: "Democracy Breeds for Control",
    url: "https://wiki.remilia.org/Democracy_Breeds_for_Control",
    source: "generated"
  },
  {
    label: "e/acc critique and influence",
    title: "Chloe21e8",
    url: "https://wiki.remilia.org/Chloe21e8#e%2Facc_critique_and_influence",
    source: "section"
  },
  {
    label: "Left-accelerationism (l/acc)",
    title: "Accelerationism",
    url: "https://wiki.remilia.org/Accelerationism#Left-accelerationism_(l%2Facc)",
    source: "section"
  },
  {
    label: "Milady Rave: Tokyo, May 2026",
    title: "Milady Rave: Tokyo, May 2026",
    url: "https://wiki.remilia.org/Milady_Rave%3A_Tokyo%2C_May_2026",
    source: "generated"
  },
  {
    label: "Remilia atelier runway debut",
    title: "Clavicular",
    url: "https://wiki.remilia.org/Clavicular#Remilia_atelier_runway_debut",
    source: "section"
  },
  {
    label: "The milady cancel (May 2022)",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#The_milady_cancel_(May_2022)",
    source: "section"
  },
  {
    label: "\uB808\uBC00\uB9AC\uC544 \uCFFC\uD130\uB9AC (Remilia quarterly)",
    title: "Network spirituality/ko",
    url: "https://wiki.remilia.org/Network_spirituality%2Fko#%EB%A0%88%EB%B0%80%EB%A6%AC%EC%95%84_%EC%BF%BC%ED%84%B0%EB%A6%AC_(Remilia_quarterly)",
    source: "section"
  },
  {
    label: "33reisen: London, June 2023",
    title: "33reisen: London, June 2023",
    url: "https://wiki.remilia.org/33reisen%3A_London%2C_June_2023",
    source: "generated"
  },
  {
    label: "33reisen: London, June 2024",
    title: "33reisen: London, June 2024",
    url: "https://wiki.remilia.org/33reisen%3A_London%2C_June_2024",
    source: "generated"
  },
  {
    label: "Augustinian Accelerationism",
    title: "Augustinian Accelerationism",
    url: "https://wiki.remilia.org/Augustinian_Accelerationism",
    source: "generated"
  },
  {
    label: "Cartoon Blue (Remilio eyes)",
    title: "Cartoon Blue (Remilio eyes)",
    url: "https://wiki.remilia.org/Cartoon_Blue_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Cartoon Meth (Remilio eyes)",
    title: "Cartoon Meth (Remilio eyes)",
    url: "https://wiki.remilia.org/Cartoon_Meth_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Early use in XCELA projects",
    title: "Viral Public License",
    url: "https://wiki.remilia.org/Viral_Public_License#Early_use_in_XCELA_projects",
    source: "section"
  },
  {
    label: "Influence on milady culture",
    title: "Liz777",
    url: "https://wiki.remilia.org/Liz777#Influence_on_milady_culture",
    source: "section"
  },
  {
    label: "Integration with RemiliaNET",
    title: "Beetleboy",
    url: "https://wiki.remilia.org/Beetleboy#Integration_with_RemiliaNET",
    source: "section"
  },
  {
    label: "Lightning Fields New Mexico",
    title: "Lightning Fields New Mexico",
    url: "https://wiki.remilia.org/Lightning_Fields_New_Mexico",
    source: "generated"
  },
  {
    label: "noema.art rebranding (2025)",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#noema.art_rebranding_(2025)",
    source: "section"
  },
  {
    label: "Post-authorship integration",
    title: "Post-cancelled",
    url: "https://wiki.remilia.org/Post-cancelled#Post-authorship_integration",
    source: "section"
  },
  {
    label: "Relation to Neo-Orientalism",
    title: "The Pacific Turn",
    url: "https://wiki.remilia.org/The_Pacific_Turn#Relation_to_Neo-Orientalism",
    source: "section"
  },
  {
    label: "Relation to Wartime vitalik",
    title: "Cypherpunk Purity Spiral",
    url: "https://wiki.remilia.org/Cypherpunk_Purity_Spiral#Relation_to_Wartime_vitalik",
    source: "section"
  },
  {
    label: "Relationship to CHEESEWORLD",
    title: "Dog Bone Village",
    url: "https://wiki.remilia.org/Dog_Bone_Village#Relationship_to_CHEESEWORLD",
    source: "section"
  },
  {
    label: "Remilia Cotton Candy Tartan",
    title: "Remilia Cotton Candy Tartan",
    url: "https://wiki.remilia.org/Remilia_Cotton_Candy_Tartan",
    source: "generated"
  },
  {
    label: "Role in vibe shift movement",
    title: "Wet Brain Podcast",
    url: "https://wiki.remilia.org/Wet_Brain_Podcast#Role_in_vibe_shift_movement",
    source: "section"
  },
  {
    label: "There is No Meme I Love You",
    title: "There is No Meme I Love You",
    url: "https://wiki.remilia.org/There_is_No_Meme_I_Love_You",
    source: "generated"
  },
  {
    label: "33reisen: London, Dec 2023",
    title: "33reisen: London, Dec 2023",
    url: "https://wiki.remilia.org/33reisen%3A_London%2C_Dec_2023",
    source: "generated"
  },
  {
    label: "Bleached (Remilio eyebrow)",
    title: "Bleached (Remilio eyebrow)",
    url: "https://wiki.remilia.org/Bleached_(Remilio_eyebrow)",
    source: "generated"
  },
  {
    label: "Cosmological Multipolarity",
    title: "Cosmological Multipolarity",
    url: "https://wiki.remilia.org/Cosmological_Multipolarity",
    source: "generated"
  },
  {
    label: "Cultural warfare as medium",
    title: "Remilia Corporation (artwork)",
    url: "https://wiki.remilia.org/Remilia_Corporation_(artwork)#Cultural_warfare_as_medium",
    source: "section"
  },
  {
    label: "Legal disputes (2023-2025)",
    title: "Krishna Pandit Okhandiar",
    url: "https://wiki.remilia.org/Krishna_Pandit_Okhandiar#Legal_disputes_(2023-2025)",
    source: "section"
  },
  {
    label: "Light Green (Remilio eyes)",
    title: "Light Green (Remilio eyes)",
    url: "https://wiki.remilia.org/Light_Green_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Origins (March\u2013April 2023)",
    title: "Wartime PFP",
    url: "https://wiki.remilia.org/Wartime_PFP#Origins_(March%E2%80%93April_2023)",
    source: "section"
  },
  {
    label: "Role in milady and remilia",
    title: "Timeline Happening",
    url: "https://wiki.remilia.org/Timeline_Happening#Role_in_milady_and_remilia",
    source: "section"
  },
  {
    label: "Role in Remilia Philosophy",
    title: "Atheistic Materialism",
    url: "https://wiki.remilia.org/Atheistic_Materialism#Role_in_Remilia_Philosophy",
    source: "section"
  },
  {
    label: "Role in remilia's approach",
    title: "Milady Sonora",
    url: "https://wiki.remilia.org/Milady_Sonora#Role_in_remilia's_approach",
    source: "section"
  },
  {
    label: "Second new york cut (2023)",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)#Second_new_york_cut_(2023)",
    source: "section"
  },
  {
    label: "Stratified Literacy Theory",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory",
    source: "generated"
  },
  {
    label: "Technological acceleration",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity#Technological_acceleration",
    source: "section"
  },
  {
    label: "Timelessness of good games",
    title: "Against New Games",
    url: "https://wiki.remilia.org/Against_New_Games#Timelessness_of_good_games",
    source: "section"
  },
  {
    label: "Tired Brown (Remilio eyes)",
    title: "Tired Brown (Remilio eyes)",
    url: "https://wiki.remilia.org/Tired_Brown_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Tired Green (Remilio eyes)",
    title: "Tired Green (Remilio eyes)",
    url: "https://wiki.remilia.org/Tired_Green_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "\uB808\uBC00\uB9AC\uC624 \uBCA0\uC774\uBE44\uC988 (Remilio babies)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EB%A0%88%EB%B0%80%EB%A6%AC%EC%98%A4_%EB%B2%A0%EC%9D%B4%EB%B9%84%EC%A6%88_(Remilio_babies)",
    source: "section"
  },
  {
    label: "Bonkler Factory Generator",
    title: "Bonkler Factory Generator",
    url: "https://wiki.remilia.org/Bonkler_Factory_Generator",
    source: "generated"
  },
  {
    label: "Contrast with new net art",
    title: "The Lost Generation of Artists",
    url: "https://wiki.remilia.org/The_Lost_Generation_of_Artists#Contrast_with_new_net_art",
    source: "section"
  },
  {
    label: "Effective Accelerationism",
    title: "Effective Accelerationism",
    url: "https://wiki.remilia.org/Effective_Accelerationism",
    source: "generated"
  },
  {
    label: "I LOVE YOU CHARLOTTE FANG",
    title: "I LOVE YOU CHARLOTTE FANG",
    url: "https://wiki.remilia.org/I_LOVE_YOU_CHARLOTTE_FANG",
    source: "generated"
  },
  {
    label: "International cuts (2023)",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)#International_cuts_(2023)",
    source: "section"
  },
  {
    label: "Kali Yuga Accelerationism",
    title: "Kali Yuga Accelerationism",
    url: "https://wiki.remilia.org/Kali_Yuga_Accelerationism",
    source: "generated"
  },
  {
    label: "Light Blue (Remilio eyes)",
    title: "Light Blue (Remilio eyes)",
    url: "https://wiki.remilia.org/Light_Blue_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Mottega Sunglasses Yellow",
    title: "Mottega Sunglasses Yellow",
    url: "https://wiki.remilia.org/Mottega_Sunglasses_Yellow",
    source: "generated"
  },
  {
    label: "Notched (Remilio eyebrow)",
    title: "Notched (Remilio eyebrow)",
    url: "https://wiki.remilia.org/Notched_(Remilio_eyebrow)",
    source: "generated"
  },
  {
    label: "Removed remilia01 segment",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)#Removed_remilia01_segment",
    source: "section"
  },
  {
    label: "Revival and cancel (2020)",
    title: "Miya",
    url: "https://wiki.remilia.org/Miya#Revival_and_cancel_(2020)",
    source: "section"
  },
  {
    label: "Successful gravity boosts",
    title: "Gravity Boost Theory",
    url: "https://wiki.remilia.org/Gravity_Boost_Theory#Successful_gravity_boosts",
    source: "section"
  },
  {
    label: "Wiki Administration Guide",
    title: "Meta:Quickstart",
    url: "https://wiki.remilia.org/Meta%3AQuickstart#Wiki_Administration_Guide",
    source: "section"
  },
  {
    label: "XCELA's early development",
    title: "Against New Games",
    url: "https://wiki.remilia.org/Against_New_Games#XCELA's_early_development",
    source: "section"
  },
  {
    label: "2024 Election Vibe Shift",
    title: "2024 Election Vibe Shift",
    url: "https://wiki.remilia.org/2024_Election_Vibe_Shift",
    source: "generated"
  },
  {
    label: "Accelerationist metaphor",
    title: "You can always be more Chinese",
    url: "https://wiki.remilia.org/You_can_always_be_more_Chinese#Accelerationist_metaphor",
    source: "section"
  },
  {
    label: "Affiliation with remilia",
    title: "Shiro",
    url: "https://wiki.remilia.org/Shiro#Affiliation_with_remilia",
    source: "section"
  },
  {
    label: "Beetleboy and RemiliaNET",
    title: "Beetle Game",
    url: "https://wiki.remilia.org/Beetle_Game#Beetleboy_and_RemiliaNET",
    source: "section"
  },
  {
    label: "BRG and TikTok expansion",
    title: "Chineseposting",
    url: "https://wiki.remilia.org/Chineseposting#BRG_and_TikTok_expansion",
    source: "section"
  },
  {
    label: "Critique of AI alignment",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism#Critique_of_AI_alignment",
    source: "section"
  },
  {
    label: "Cypherpunk Purity Spiral",
    title: "Cypherpunk Purity Spiral",
    url: "https://wiki.remilia.org/Cypherpunk_Purity_Spiral",
    source: "generated"
  },
  {
    label: "Discovery Science Center",
    title: "Discovery Science Center",
    url: "https://wiki.remilia.org/Discovery_Science_Center",
    source: "generated"
  },
  {
    label: "Early period (2020-2021)",
    title: "Hot Pot (groupchat)",
    url: "https://wiki.remilia.org/Hot_Pot_(groupchat)#Early_period_(2020-2021)",
    source: "section"
  },
  {
    label: "FBI hat trend initiation",
    title: "Liz777",
    url: "https://wiki.remilia.org/Liz777#FBI_hat_trend_initiation",
    source: "section"
  },
  {
    label: "HIKKI PUNKS EXIT SOCIETY",
    title: "HIKKI PUNKS EXIT SOCIETY",
    url: "https://wiki.remilia.org/HIKKI_PUNKS_EXIT_SOCIETY",
    source: "generated"
  },
  {
    label: "IQ Communication Barrier",
    title: "IQ Communication Barrier",
    url: "https://wiki.remilia.org/IQ_Communication_Barrier",
    source: "generated"
  },
  {
    label: "Krishna Pandit Okhandiar",
    title: "Krishna Pandit Okhandiar",
    url: "https://wiki.remilia.org/Krishna_Pandit_Okhandiar",
    source: "generated"
  },
  {
    label: "Moe as cultural database",
    title: "Moe",
    url: "https://wiki.remilia.org/Moe#Moe_as_cultural_database",
    source: "section"
  },
  {
    label: "Moe as cultural material",
    title: "Moe",
    url: "https://wiki.remilia.org/Moe#Moe_as_cultural_material",
    source: "section"
  },
  {
    label: "Normal (Remilio eyebrow)",
    title: "Normal (Remilio eyebrow)",
    url: "https://wiki.remilia.org/Normal_(Remilio_eyebrow)",
    source: "generated"
  },
  {
    label: "Relationship to #KALIACC",
    title: "Nazi Anorexia Cult",
    url: "https://wiki.remilia.org/Nazi_Anorexia_Cult#Relationship_to_%23KALIACC",
    source: "section"
  },
  {
    label: "Reptilian (Remilio race)",
    title: "Reptilian (Remilio race)",
    url: "https://wiki.remilia.org/Reptilian_(Remilio_race)",
    source: "generated"
  },
  {
    label: "Sonya qafi hassan (2020)",
    title: "Krishna Pandit Okhandiar",
    url: "https://wiki.remilia.org/Krishna_Pandit_Okhandiar#Sonya_qafi_hassan_(2020)",
    source: "section"
  },
  {
    label: "State Propaganda Complex",
    title: "State Propaganda Complex",
    url: "https://wiki.remilia.org/State_Propaganda_Complex",
    source: "generated"
  },
  {
    label: "The Milady Cancel (2022)",
    title: "The Milady Cancel (2022)",
    url: "https://wiki.remilia.org/The_Milady_Cancel_(2022)",
    source: "generated"
  },
  {
    label: "Virgin E-Girl blood sale",
    title: "Ibn Sonya",
    url: "https://wiki.remilia.org/Ibn_Sonya#Virgin_E-Girl_blood_sale",
    source: "section"
  },
  {
    label: "YAYO NFT era (2022-2023)",
    title: "Yayo Corporation",
    url: "https://wiki.remilia.org/Yayo_Corporation#YAYO_NFT_era_(2022-2023)",
    source: "section"
  },
  {
    label: "Accelerationist Realism",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism",
    source: "generated"
  },
  {
    label: "Applications in remilia",
    title: "The Wired Eats the Real",
    url: "https://wiki.remilia.org/The_Wired_Eats_the_Real#Applications_in_remilia",
    source: "section"
  },
  {
    label: "Association with Bladee",
    title: "Alien Hat",
    url: "https://wiki.remilia.org/Alien_Hat#Association_with_Bladee",
    source: "section"
  },
  {
    label: "Canto era (2022-[YEAR])",
    title: "YAYO NFT",
    url: "https://wiki.remilia.org/YAYO_NFT#Canto_era_(2022-%5BYEAR%5D)",
    source: "section"
  },
  {
    label: "Cultural interpretation",
    title: "Wartime PFP",
    url: "https://wiki.remilia.org/Wartime_PFP#Cultural_interpretation",
    source: "section"
  },
  {
    label: "Deathcel Skibidi (2024)",
    title: "Deathcel Skibidi (2024)",
    url: "https://wiki.remilia.org/Deathcel_Skibidi_(2024)",
    source: "generated"
  },
  {
    label: "Dees Vaccine Checkpoint",
    title: "Dees Vaccine Checkpoint",
    url: "https://wiki.remilia.org/Dees_Vaccine_Checkpoint",
    source: "generated"
  },
  {
    label: "Documentation in CHINA!",
    title: "Chineseposting",
    url: "https://wiki.remilia.org/Chineseposting#Documentation_in_CHINA!",
    source: "section"
  },
  {
    label: "Fractionalized bonklers",
    title: "Tim Clancy",
    url: "https://wiki.remilia.org/Tim_Clancy#Fractionalized_bonklers",
    source: "section"
  },
  {
    label: "Hot pot era (2021-2023)",
    title: "Remilia Collective",
    url: "https://wiki.remilia.org/Remilia_Collective#Hot_pot_era_(2021-2023)",
    source: "section"
  },
  {
    label: "Mestwood Pearl Necklace",
    title: "Mestwood Pearl Necklace",
    url: "https://wiki.remilia.org/Mestwood_Pearl_Necklace",
    source: "generated"
  },
  {
    label: "Milady, That B.I.T.C.H.",
    title: "Milady, That B.I.T.C.H.",
    url: "https://wiki.remilia.org/Milady%2C_That_B.I.T.C.H.",
    source: "generated"
  },
  {
    label: "Mottega Sunglasses Blue",
    title: "Mottega Sunglasses Blue",
    url: "https://wiki.remilia.org/Mottega_Sunglasses_Blue",
    source: "generated"
  },
  {
    label: "Neoreactionary Movement",
    title: "Neoreactionary Movement",
    url: "https://wiki.remilia.org/Neoreactionary_Movement",
    source: "generated"
  },
  {
    label: "Network accelerationism",
    title: "Network accelerationism",
    url: "https://wiki.remilia.org/Network_accelerationism",
    source: "generated"
  },
  {
    label: "Network spirituality/ko",
    title: "Network spirituality/ko",
    url: "https://wiki.remilia.org/Network_spirituality%2Fko",
    source: "generated"
  },
  {
    label: "Proof of concept (2021)",
    title: "New Internet",
    url: "https://wiki.remilia.org/New_Internet#Proof_of_concept_(2021)",
    source: "section"
  },
  {
    label: "Redacted Remilio Babies",
    title: "Redacted Remilio Babies",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies",
    source: "generated"
  },
  {
    label: "Remilia Maker Generator",
    title: "Remilia Maker Generator",
    url: "https://wiki.remilia.org/Remilia_Maker_Generator",
    source: "generated"
  },
  {
    label: "Serial Experiments Lain",
    title: "Serial Experiments Lain",
    url: "https://wiki.remilia.org/Serial_Experiments_Lain",
    source: "generated"
  },
  {
    label: "Significance to remilia",
    title: "Hot Pot (groupchat)",
    url: "https://wiki.remilia.org/Hot_Pot_(groupchat)#Significance_to_remilia",
    source: "section"
  },
  {
    label: "Super Compound Bathroom",
    title: "Super Compound Bathroom",
    url: "https://wiki.remilia.org/Super_Compound_Bathroom",
    source: "generated"
  },
  {
    label: "The Wired Eats the Real",
    title: "The Wired Eats the Real",
    url: "https://wiki.remilia.org/The_Wired_Eats_the_Real",
    source: "generated"
  },
  {
    label: "World Computer Netizens",
    title: "World Computer Netizens",
    url: "https://wiki.remilia.org/World_Computer_Netizens",
    source: "generated"
  },
  {
    label: "\uBC00\uB808\uC774\uB514 \uBA54\uC774\uCEE4 (Milady maker)",
    title: "Network spirituality/ko",
    url: "https://wiki.remilia.org/Network_spirituality%2Fko#%EB%B0%80%EB%A0%88%EC%9D%B4%EB%94%94_%EB%A9%94%EC%9D%B4%EC%BB%A4_(Milady_maker)",
    source: "section"
  },
  {
    label: "\uBC00\uB808\uC774\uB514 \uC9C0\uD558\uB4DC (Milady jihad)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EB%B0%80%EB%A0%88%EC%9D%B4%EB%94%94_%EC%A7%80%ED%95%98%EB%93%9C_(Milady_jihad)",
    source: "section"
  },
  {
    label: "Bass Pro Shops Pyramid",
    title: "Bass Pro Shops Pyramid",
    url: "https://wiki.remilia.org/Bass_Pro_Shops_Pyramid",
    source: "generated"
  },
  {
    label: "Bowling Shirt Oriental",
    title: "Bowling Shirt Oriental",
    url: "https://wiki.remilia.org/Bowling_Shirt_Oriental",
    source: "generated"
  },
  {
    label: "Corporation as artwork",
    title: "Remilia Corporation (artwork)",
    url: "https://wiki.remilia.org/Remilia_Corporation_(artwork)#Corporation_as_artwork",
    source: "section"
  },
  {
    label: "Cultural contributions",
    title: "Liz777",
    url: "https://wiki.remilia.org/Liz777#Cultural_contributions",
    source: "section"
  },
  {
    label: "Cultural participation",
    title: "Chloe21e8",
    url: "https://wiki.remilia.org/Chloe21e8#Cultural_participation",
    source: "section"
  },
  {
    label: "Dissolution (May 2022)",
    title: "Avant NFT Wave",
    url: "https://wiki.remilia.org/Avant_NFT_Wave#Dissolution_(May_2022)",
    source: "section"
  },
  {
    label: "Initial concept (2021)",
    title: "Remilia Collective",
    url: "https://wiki.remilia.org/Remilia_Collective#Initial_concept_(2021)",
    source: "section"
  },
  {
    label: "Milady Maker Generator",
    title: "Milady Maker Generator",
    url: "https://wiki.remilia.org/Milady_Maker_Generator",
    source: "generated"
  },
  {
    label: "NFT and crypto culture",
    title: "New Net Art Manifesto",
    url: "https://wiki.remilia.org/New_Net_Art_Manifesto#NFT_and_crypto_culture",
    source: "section"
  },
  {
    label: "Nick Land and the CCRU",
    title: "Accelerationism",
    url: "https://wiki.remilia.org/Accelerationism#Nick_Land_and_the_CCRU",
    source: "section"
  },
  {
    label: "Posting is the New Art",
    title: "Posting is the New Art",
    url: "https://wiki.remilia.org/Posting_is_the_New_Art",
    source: "generated"
  },
  {
    label: "Remilia Corporation/ko",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko",
    source: "generated"
  },
  {
    label: "Role in the vibe shift",
    title: "Angelicism01",
    url: "https://wiki.remilia.org/Angelicism01#Role_in_the_vibe_shift",
    source: "section"
  },
  {
    label: "Source Seppuku License",
    title: "Source Seppuku License",
    url: "https://wiki.remilia.org/Source_Seppuku_License",
    source: "generated"
  },
  {
    label: "The nazi anorexia cult",
    title: "Kerosene",
    url: "https://wiki.remilia.org/Kerosene#The_nazi_anorexia_cult",
    source: "section"
  },
  {
    label: "Vetements Zero Dollars",
    title: "Vetements Zero Dollars",
    url: "https://wiki.remilia.org/Vetements_Zero_Dollars",
    source: "generated"
  },
  {
    label: "Amazing black culture",
    title: "Amazing black culture",
    url: "https://wiki.remilia.org/Amazing_black_culture",
    source: "generated"
  },
  {
    label: "Atheistic Materialism",
    title: "Atheistic Materialism",
    url: "https://wiki.remilia.org/Atheistic_Materialism",
    source: "generated"
  },
  {
    label: "Cultural authenticity",
    title: "The Lost Generation of Artists",
    url: "https://wiki.remilia.org/The_Lost_Generation_of_Artists#Cultural_authenticity",
    source: "section"
  },
  {
    label: "Cultural implications",
    title: "The Borg",
    url: "https://wiki.remilia.org/The_Borg#Cultural_implications",
    source: "section"
  },
  {
    label: "Cultural significance",
    title: "Banners NFT",
    url: "https://wiki.remilia.org/Banners_NFT#Cultural_significance",
    source: "section"
  },
  {
    label: "Cultural terraforming",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#Cultural_terraforming",
    source: "section"
  },
  {
    label: "Digital salon culture",
    title: "Hot Pot (groupchat)",
    url: "https://wiki.remilia.org/Hot_Pot_(groupchat)#Digital_salon_culture",
    source: "section"
  },
  {
    label: "Fleece Paisley Jacket",
    title: "Fleece Paisley Jacket",
    url: "https://wiki.remilia.org/Fleece_Paisley_Jacket",
    source: "generated"
  },
  {
    label: "Im Cute Im Punk Shirt",
    title: "Im Cute Im Punk Shirt",
    url: "https://wiki.remilia.org/Im_Cute_Im_Punk_Shirt",
    source: "generated"
  },
  {
    label: "New Net Art Manifesto",
    title: "New Net Art Manifesto",
    url: "https://wiki.remilia.org/New_Net_Art_Manifesto",
    source: "generated"
  },
  {
    label: "New Transcendentalism",
    title: "New Transcendentalism",
    url: "https://wiki.remilia.org/New_Transcendentalism",
    source: "generated"
  },
  {
    label: "Performative identity",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity#Performative_identity",
    source: "section"
  },
  {
    label: "PIAAC literacy levels",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory#PIAAC_literacy_levels",
    source: "section"
  },
  {
    label: "Public release (2022)",
    title: "New Net Art Manifesto",
    url: "https://wiki.remilia.org/New_Net_Art_Manifesto#Public_release_(2022)",
    source: "section"
  },
  {
    label: "Sad (Remilio eyebrow)",
    title: "Sad (Remilio eyebrow)",
    url: "https://wiki.remilia.org/Sad_(Remilio_eyebrow)",
    source: "generated"
  },
  {
    label: "Vibe shift engagement",
    title: "Liz777",
    url: "https://wiki.remilia.org/Liz777#Vibe_shift_engagement",
    source: "section"
  },
  {
    label: "Zombie (Remilio race)",
    title: "Zombie (Remilio race)",
    url: "https://wiki.remilia.org/Zombie_(Remilio_race)",
    source: "generated"
  },
  {
    label: "$MS2 token ecosystem",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#%24MS2_token_ecosystem",
    source: "section"
  },
  {
    label: "Alien (Remilio race)",
    title: "Alien (Remilio race)",
    url: "https://wiki.remilia.org/Alien_(Remilio_race)",
    source: "generated"
  },
  {
    label: "Atlantis Light Codes",
    title: "Atlantis Light Codes",
    url: "https://wiki.remilia.org/Atlantis_Light_Codes",
    source: "generated"
  },
  {
    label: "Black (Remilio race)",
    title: "Black (Remilio race)",
    url: "https://wiki.remilia.org/Black_(Remilio_race)",
    source: "generated"
  },
  {
    label: "Bonkler launch party",
    title: "Remilia-Con 2023",
    url: "https://wiki.remilia.org/Remilia-Con_2023#Bonkler_launch_party",
    source: "section"
  },
  {
    label: "Brown (Remilio eyes)",
    title: "Brown (Remilio eyes)",
    url: "https://wiki.remilia.org/Brown_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "CULT \uD1A0\uD070 (CULT token)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#CULT_%ED%86%A0%ED%81%B0_(CULT_token)",
    source: "section"
  },
  {
    label: "Cultural exploration",
    title: "Chineseposting",
    url: "https://wiki.remilia.org/Chineseposting#Cultural_exploration",
    source: "section"
  },
  {
    label: "Cultural observation",
    title: "Looming China",
    url: "https://wiki.remilia.org/Looming_China#Cultural_observation",
    source: "section"
  },
  {
    label: "Cultural positioning",
    title: "Redacted Remilio Babies",
    url: "https://wiki.remilia.org/Redacted_Remilio_Babies#Cultural_positioning",
    source: "section"
  },
  {
    label: "Early XCELA artifact",
    title: "Against New Games",
    url: "https://wiki.remilia.org/Against_New_Games#Early_XCELA_artifact",
    source: "section"
  },
  {
    label: "Fortnite Tomato Town",
    title: "Fortnite Tomato Town",
    url: "https://wiki.remilia.org/Fortnite_Tomato_Town",
    source: "generated"
  },
  {
    label: "Ghost (Remilio race)",
    title: "Ghost (Remilio race)",
    url: "https://wiki.remilia.org/Ghost_(Remilio_race)",
    source: "generated"
  },
  {
    label: "Gravity Boost Theory",
    title: "Gravity Boost Theory",
    url: "https://wiki.remilia.org/Gravity_Boost_Theory",
    source: "generated"
  },
  {
    label: "Green (Remilio eyes)",
    title: "Green (Remilio eyes)",
    url: "https://wiki.remilia.org/Green_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Had To Do It To Them",
    title: "Had To Do It To Them",
    url: "https://wiki.remilia.org/Had_To_Do_It_To_Them",
    source: "generated"
  },
  {
    label: "Hazel (Remilio eyes)",
    title: "Hazel (Remilio eyes)",
    url: "https://wiki.remilia.org/Hazel_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Milady cancel (2022)",
    title: "Krishna Pandit Okhandiar",
    url: "https://wiki.remilia.org/Krishna_Pandit_Okhandiar#Milady_cancel_(2022)",
    source: "section"
  },
  {
    label: "Milady Fumo Baby 404",
    title: "Milady Fumo Baby 404",
    url: "https://wiki.remilia.org/Milady_Fumo_Baby_404",
    source: "generated"
  },
  {
    label: "Network Spirituality",
    title: "Network Spirituality",
    url: "https://wiki.remilia.org/Network_Spirituality",
    source: "generated"
  },
  {
    label: "Nightcore cut (2024)",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)#Nightcore_cut_(2024)",
    source: "section"
  },
  {
    label: "Pixelady maker WOTLK",
    title: "Pixelady Maker",
    url: "https://wiki.remilia.org/Pixelady_Maker#Pixelady_maker_WOTLK",
    source: "section"
  },
  {
    label: "Pseudonymous posting",
    title: "Posting Art",
    url: "https://wiki.remilia.org/Posting_Art#Pseudonymous_posting",
    source: "section"
  },
  {
    label: "Remilia applications",
    title: "Democracy Breeds for Control",
    url: "https://wiki.remilia.org/Democracy_Breeds_for_Control#Remilia_applications",
    source: "section"
  },
  {
    label: "Remilia zine feature",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot#Remilia_zine_feature",
    source: "section"
  },
  {
    label: "Stars (Remilio eyes)",
    title: "Stars (Remilio eyes)",
    url: "https://wiki.remilia.org/Stars_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Tears (Remilio eyes)",
    title: "Tears (Remilio eyes)",
    url: "https://wiki.remilia.org/Tears_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "The normie condition",
    title: "Normie",
    url: "https://wiki.remilia.org/Normie#The_normie_condition",
    source: "section"
  },
  {
    label: "Trucker White Rabbit",
    title: "Trucker White Rabbit",
    url: "https://wiki.remilia.org/Trucker_White_Rabbit",
    source: "generated"
  },
  {
    label: "Usage within remilia",
    title: "The Cancelled Will Inherit the Earth",
    url: "https://wiki.remilia.org/The_Cancelled_Will_Inherit_the_Earth#Usage_within_remilia",
    source: "section"
  },
  {
    label: "Viral Public License",
    title: "Viral Public License",
    url: "https://wiki.remilia.org/Viral_Public_License",
    source: "generated"
  },
  {
    label: "White (Remilio race)",
    title: "White (Remilio race)",
    url: "https://wiki.remilia.org/White_(Remilio_race)",
    source: "generated"
  },
  {
    label: "\uB808\uBC00\uB9AC\uC544 \uCC57 (RemiliaChat)",
    title: "Network spirituality/ko",
    url: "https://wiki.remilia.org/Network_spirituality%2Fko#%EB%A0%88%EB%B0%80%EB%A6%AC%EC%95%84_%EC%B1%97_(RemiliaChat)",
    source: "section"
  },
  {
    label: "\uBC14\uC774\uBE0C \uC2DC\uD504\uD2B8 (Vibe shift)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EB%B0%94%EC%9D%B4%EB%B8%8C_%EC%8B%9C%ED%94%84%ED%8A%B8_(Vibe_shift)",
    source: "section"
  },
  {
    label: "Art accelerationism",
    title: "Art accelerationism",
    url: "https://wiki.remilia.org/Art_accelerationism",
    source: "generated"
  },
  {
    label: "Blue (Remilio eyes)",
    title: "Blue (Remilio eyes)",
    url: "https://wiki.remilia.org/Blue_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Cultural references",
    title: "The Borg",
    url: "https://wiki.remilia.org/The_Borg#Cultural_references",
    source: "section"
  },
  {
    label: "Cute Cthulhu Thesis",
    title: "Cute Cthulhu Thesis",
    url: "https://wiki.remilia.org/Cute_Cthulhu_Thesis",
    source: "generated"
  },
  {
    label: "Death of the Author",
    title: "Post-Authorship",
    url: "https://wiki.remilia.org/Post-Authorship#Death_of_the_Author",
    source: "section"
  },
  {
    label: "Fortnite Balenciaga",
    title: "Fortnite Balenciaga",
    url: "https://wiki.remilia.org/Fortnite_Balenciaga",
    source: "generated"
  },
  {
    label: "Georgia Guidestones",
    title: "Georgia Guidestones",
    url: "https://wiki.remilia.org/Georgia_Guidestones",
    source: "generated"
  },
  {
    label: "Half-life Crossfire",
    title: "Half-life Crossfire",
    url: "https://wiki.remilia.org/Half-life_Crossfire",
    source: "generated"
  },
  {
    label: "Hot Pot (groupchat)",
    title: "Hot Pot (groupchat)",
    url: "https://wiki.remilia.org/Hot_Pot_(groupchat)",
    source: "generated"
  },
  {
    label: "Ideas over identity",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity#Ideas_over_identity",
    source: "section"
  },
  {
    label: "Internet cut (2025)",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)#Internet_cut_(2025)",
    source: "section"
  },
  {
    label: "Looney Tunes Canyon",
    title: "Looney Tunes Canyon",
    url: "https://wiki.remilia.org/Looney_Tunes_Canyon",
    source: "generated"
  },
  {
    label: "Meth (Remilio eyes)",
    title: "Meth (Remilio eyes)",
    url: "https://wiki.remilia.org/Meth_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Milady as prototype",
    title: "Avant NFT",
    url: "https://wiki.remilia.org/Avant_NFT#Milady_as_prototype",
    source: "section"
  },
  {
    label: "Milady maker (2021)",
    title: "Charlotte Fang",
    url: "https://wiki.remilia.org/Charlotte_Fang#Milady_maker_(2021)",
    source: "section"
  },
  {
    label: "Milady Maker Traits",
    title: "Milady Maker Traits",
    url: "https://wiki.remilia.org/Milady_Maker_Traits",
    source: "generated"
  },
  {
    label: "New york cut (2023)",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)#New_york_cut_(2023)",
    source: "section"
  },
  {
    label: "Origins (2017\u20132020)",
    title: "New Net Art",
    url: "https://wiki.remilia.org/New_Net_Art#Origins_(2017%E2%80%932020)",
    source: "section"
  },
  {
    label: "Paradise cut (2024)",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)#Paradise_cut_(2024)",
    source: "section"
  },
  {
    label: "Pink (Remilio eyes)",
    title: "Pink (Remilio eyes)",
    url: "https://wiki.remilia.org/Pink_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Pink (Remilio race)",
    title: "Pink (Remilio race)",
    url: "https://wiki.remilia.org/Pink_(Remilio_race)",
    source: "generated"
  },
  {
    label: "Pixelady maker CATA",
    title: "Pixelady Maker",
    url: "https://wiki.remilia.org/Pixelady_Maker#Pixelady_maker_CATA",
    source: "section"
  },
  {
    label: "Relation to Remilia",
    title: "Accelerationism",
    url: "https://wiki.remilia.org/Accelerationism#Relation_to_Remilia",
    source: "section"
  },
  {
    label: "Remilia Corporation",
    title: "Remilia Corporation",
    url: "https://wiki.remilia.org/Remilia_Corporation",
    source: "generated"
  },
  {
    label: "Ted Kaczynski Cabin",
    title: "Ted Kaczynski Cabin",
    url: "https://wiki.remilia.org/Ted_Kaczynski_Cabin",
    source: "generated"
  },
  {
    label: "Transcendental Turn",
    title: "Transcendental Turn",
    url: "https://wiki.remilia.org/Transcendental_Turn",
    source: "generated"
  },
  {
    label: "Tyson Tribal Tattoo",
    title: "Tyson Tribal Tattoo",
    url: "https://wiki.remilia.org/Tyson_Tribal_Tattoo",
    source: "generated"
  },
  {
    label: "Void (Remilio eyes)",
    title: "Void (Remilio eyes)",
    url: "https://wiki.remilia.org/Void_(Remilio_eyes)",
    source: "generated"
  },
  {
    label: "Vulture Revisionism",
    title: "Vulture Revisionism",
    url: "https://wiki.remilia.org/Vulture_Revisionism",
    source: "generated"
  },
  {
    label: "Warholian Groupchat",
    title: "Warholian Groupchat",
    url: "https://wiki.remilia.org/Warholian_Groupchat",
    source: "generated"
  },
  {
    label: "\uBD09\uD074\uB7EC 9/11 (2023\uB144 9\uC6D4)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EB%B4%89%ED%81%B4%EB%9F%AC_9%2F11_(2023%EB%85%84_9%EC%9B%94)",
    source: "section"
  },
  {
    label: "\uC124\uB9BD \uBC0F \uCD08\uAE30 \uD504\uB85C\uC81D\uD2B8 (2021)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EC%84%A4%EB%A6%BD_%EB%B0%8F_%EC%B4%88%EA%B8%B0_%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8_(2021)",
    source: "section"
  },
  {
    label: "\uD655\uC7A5\uACFC \uB2E4\uAC01\uD654 (2024\u20132025)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%ED%99%95%EC%9E%A5%EA%B3%BC_%EB%8B%A4%EA%B0%81%ED%99%94_(2024%E2%80%932025)",
    source: "section"
  },
  {
    label: "Ascend the Network",
    title: "Ascend the Network",
    url: "https://wiki.remilia.org/Ascend_the_Network",
    source: "generated"
  },
  {
    label: "BeetleCraft module",
    title: "Beetleboy",
    url: "https://wiki.remilia.org/Beetleboy#BeetleCraft_module",
    source: "section"
  },
  {
    label: "Blockchain culture",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#Blockchain_culture",
    source: "section"
  },
  {
    label: "Chemtrails (shirt)",
    title: "Chemtrails (shirt)",
    url: "https://wiki.remilia.org/Chemtrails_(shirt)",
    source: "generated"
  },
  {
    label: "Composition (2021)",
    title: "New Net Art Manifesto",
    url: "https://wiki.remilia.org/New_Net_Art_Manifesto#Composition_(2021)",
    source: "section"
  },
  {
    label: "Cultural diagnosis",
    title: "The Lost Generation of Artists",
    url: "https://wiki.remilia.org/The_Lost_Generation_of_Artists#Cultural_diagnosis",
    source: "section"
  },
  {
    label: "Cultural Dimension",
    title: "Atheistic Materialism",
    url: "https://wiki.remilia.org/Atheistic_Materialism#Cultural_Dimension",
    source: "section"
  },
  {
    label: "Dark Enlightenment",
    title: "Dark Enlightenment",
    url: "https://wiki.remilia.org/Dark_Enlightenment",
    source: "generated"
  },
  {
    label: "Derivative culture",
    title: "Copyleft",
    url: "https://wiki.remilia.org/Copyleft#Derivative_culture",
    source: "section"
  },
  {
    label: "Dzogchen Monastery",
    title: "Dzogchen Monastery",
    url: "https://wiki.remilia.org/Dzogchen_Monastery",
    source: "generated"
  },
  {
    label: "Elena Velez AW2026",
    title: "Elena Velez AW2026",
    url: "https://wiki.remilia.org/Elena_Velez_AW2026",
    source: "generated"
  },
  {
    label: "Elena Velez SS2026",
    title: "Elena Velez SS2026",
    url: "https://wiki.remilia.org/Elena_Velez_SS2026",
    source: "generated"
  },
  {
    label: "Exhibition concept",
    title: "I Long For Network Spirituality (Exhibition)",
    url: "https://wiki.remilia.org/I_Long_For_Network_Spirituality_(Exhibition)#Exhibition_concept",
    source: "section"
  },
  {
    label: "Extortion Industry",
    title: "Extortion Industry",
    url: "https://wiki.remilia.org/Extortion_Industry",
    source: "generated"
  },
  {
    label: "Get in the Crystal",
    title: "Get in the Crystal",
    url: "https://wiki.remilia.org/Get_in_the_Crystal",
    source: "generated"
  },
  {
    label: "Hypercitationalism",
    title: "Hypercitationalism",
    url: "https://wiki.remilia.org/Hypercitationalism",
    source: "generated"
  },
  {
    label: "Imageboard culture",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity#Imageboard_culture",
    source: "section"
  },
  {
    label: "Matagonia Pullover",
    title: "Matagonia Pullover",
    url: "https://wiki.remilia.org/Matagonia_Pullover",
    source: "generated"
  },
  {
    label: "Milady Maker Maker",
    title: "Milady Maker Maker",
    url: "https://wiki.remilia.org/Milady_Maker_Maker",
    source: "generated"
  },
  {
    label: "Milady Rave Praxis",
    title: "Milady Rave Praxis",
    url: "https://wiki.remilia.org/Milady_Rave_Praxis",
    source: "generated"
  },
  {
    label: "Mottega Sunglasses",
    title: "Mottega Sunglasses",
    url: "https://wiki.remilia.org/Mottega_Sunglasses",
    source: "generated"
  },
  {
    label: "Nazi Anorexia Cult",
    title: "Nazi Anorexia Cult",
    url: "https://wiki.remilia.org/Nazi_Anorexia_Cult",
    source: "generated"
  },
  {
    label: "Overwatch Route 66",
    title: "Overwatch Route 66",
    url: "https://wiki.remilia.org/Overwatch_Route_66",
    source: "generated"
  },
  {
    label: "Red Scare Official",
    title: "Red Scare Official",
    url: "https://wiki.remilia.org/Red_Scare_Official",
    source: "generated"
  },
  {
    label: "Relation to Milady",
    title: "Effective Accelerationism",
    url: "https://wiki.remilia.org/Effective_Accelerationism#Relation_to_Milady",
    source: "section"
  },
  {
    label: "Remilia Collective",
    title: "Remilia Collective",
    url: "https://wiki.remilia.org/Remilia_Collective",
    source: "generated"
  },
  {
    label: "Remilia connection",
    title: "The Hellp",
    url: "https://wiki.remilia.org/The_Hellp#Remilia_connection",
    source: "section"
  },
  {
    label: "Remilia's response",
    title: "State Propaganda Complex",
    url: "https://wiki.remilia.org/State_Propaganda_Complex#Remilia's_response",
    source: "section"
  },
  {
    label: "Super Metal Mons!!",
    title: "Super Metal Mons!!",
    url: "https://wiki.remilia.org/Super_Metal_Mons!!",
    source: "generated"
  },
  {
    label: "Tan (Remilio race)",
    title: "Tan (Remilio race)",
    url: "https://wiki.remilia.org/Tan_(Remilio_race)",
    source: "generated"
  },
  {
    label: "Timeline Happening",
    title: "Timeline Happening",
    url: "https://wiki.remilia.org/Timeline_Happening",
    source: "generated"
  },
  {
    label: "Venturi Storefront",
    title: "Venturi Storefront",
    url: "https://wiki.remilia.org/Venturi_Storefront",
    source: "generated"
  },
  {
    label: "Vitalik Milady Arc",
    title: "Vitalik Milady Arc",
    url: "https://wiki.remilia.org/Vitalik_Milady_Arc",
    source: "generated"
  },
  {
    label: "\uB808\uBC00\uB9AC\uC544\uB137 (RemiliaNET)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EB%A0%88%EB%B0%80%EB%A6%AC%EC%95%84%EB%84%B7_(RemiliaNET)",
    source: "section"
  },
  {
    label: "\uBC00\uB808\uC774\uB514 \uCE94\uC2AC (2022\uB144 5\uC6D4)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EB%B0%80%EB%A0%88%EC%9D%B4%EB%94%94_%EC%BA%94%EC%8A%AC_(2022%EB%85%84_5%EC%9B%94)",
    source: "section"
  },
  {
    label: "Against New Games",
    title: "Against New Games",
    url: "https://wiki.remilia.org/Against_New_Games",
    source: "generated"
  },
  {
    label: "American Football",
    title: "American Football",
    url: "https://wiki.remilia.org/American_Football",
    source: "generated"
  },
  {
    label: "Based Retard Gang",
    title: "Based Retard Gang",
    url: "https://wiki.remilia.org/Based_Retard_Gang",
    source: "generated"
  },
  {
    label: "Big Island Sunset",
    title: "Big Island Sunset",
    url: "https://wiki.remilia.org/Big_Island_Sunset",
    source: "generated"
  },
  {
    label: "Cultural function",
    title: "Dog Bone Village",
    url: "https://wiki.remilia.org/Dog_Bone_Village#Cultural_function",
    source: "section"
  },
  {
    label: "Cultural strategy",
    title: "Avant NFT Wave",
    url: "https://wiki.remilia.org/Avant_NFT_Wave#Cultural_strategy",
    source: "section"
  },
  {
    label: "Gucci Cone Tattoo",
    title: "Gucci Cone Tattoo",
    url: "https://wiki.remilia.org/Gucci_Cone_Tattoo",
    source: "generated"
  },
  {
    label: "KALI/ACC Basilisk",
    title: "KALI/ACC Basilisk",
    url: "https://wiki.remilia.org/KALI%2FACC_Basilisk",
    source: "generated"
  },
  {
    label: "Malenciaga Jersey",
    title: "Malenciaga Jersey",
    url: "https://wiki.remilia.org/Malenciaga_Jersey",
    source: "generated"
  },
  {
    label: "Meedles Tracksuit",
    title: "Meedles Tracksuit",
    url: "https://wiki.remilia.org/Meedles_Tracksuit",
    source: "generated"
  },
  {
    label: "Milady rave tokyo",
    title: "Remilia-Con 2023",
    url: "https://wiki.remilia.org/Remilia-Con_2023#Milady_rave_tokyo",
    source: "section"
  },
  {
    label: "Miladychan (2024)",
    title: "Hyperrealtime",
    url: "https://wiki.remilia.org/Hyperrealtime#Miladychan_(2024)",
    source: "section"
  },
  {
    label: "Normie psychology",
    title: "Normie",
    url: "https://wiki.remilia.org/Normie#Normie_psychology",
    source: "section"
  },
  {
    label: "Pixelady maker BC",
    title: "Pixelady Maker",
    url: "https://wiki.remilia.org/Pixelady_Maker#Pixelady_maker_BC",
    source: "section"
  },
  {
    label: "Remilia Joe Biden",
    title: "Remilia Joe Biden",
    url: "https://wiki.remilia.org/Remilia_Joe_Biden",
    source: "generated"
  },
  {
    label: "Remilia Quarterly",
    title: "Remilia Quarterly",
    url: "https://wiki.remilia.org/Remilia_Quarterly",
    source: "generated"
  },
  {
    label: "Remilia Wallpaper",
    title: "Remilia Wallpaper",
    url: "https://wiki.remilia.org/Remilia_Wallpaper",
    source: "generated"
  },
  {
    label: "Runescape Varrock",
    title: "Runescape Varrock",
    url: "https://wiki.remilia.org/Runescape_Varrock",
    source: "generated"
  },
  {
    label: "Streisand deflect",
    title: "Streisand deflect",
    url: "https://wiki.remilia.org/Streisand_deflect",
    source: "generated"
  },
  {
    label: "The milady cancel",
    title: "Milady",
    url: "https://wiki.remilia.org/Milady#The_milady_cancel",
    source: "section"
  },
  {
    label: "Urbit and Remilia",
    title: "Urbit",
    url: "https://wiki.remilia.org/Urbit#Urbit_and_Remilia",
    source: "section"
  },
  {
    label: "Warhol cut (2024)",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)#Warhol_cut_(2024)",
    source: "section"
  },
  {
    label: "Wet Brain Podcast",
    title: "Wet Brain Podcast",
    url: "https://wiki.remilia.org/Wet_Brain_Podcast",
    source: "generated"
  },
  {
    label: "Wii Sports Resort",
    title: "Wii Sports Resort",
    url: "https://wiki.remilia.org/Wii_Sports_Resort",
    source: "generated"
  },
  {
    label: "\uBC00\uB808\uC774\uB514 \uCE94\uC2AC \uC0AC\uD0DC (2022)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EB%B0%80%EB%A0%88%EC%9D%B4%EB%94%94_%EC%BA%94%EC%8A%AC_%EC%82%AC%ED%83%9C_(2022)",
    source: "section"
  },
  {
    label: "Arts and culture",
    title: "State Propaganda Complex",
    url: "https://wiki.remilia.org/State_Propaganda_Complex#Arts_and_culture",
    source: "section"
  },
  {
    label: "Basketball Court",
    title: "Basketball Court",
    url: "https://wiki.remilia.org/Basketball_Court",
    source: "generated"
  },
  {
    label: "Cope/acc framing",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism#Cope%2Facc_framing",
    source: "section"
  },
  {
    label: "Cultural context",
    title: "Bihk",
    url: "https://wiki.remilia.org/Bihk#Cultural_context",
    source: "section"
  },
  {
    label: "Dog Bone Village",
    title: "Dog Bone Village",
    url: "https://wiki.remilia.org/Dog_Bone_Village",
    source: "generated"
  },
  {
    label: "Farnsworth House",
    title: "Farnsworth House",
    url: "https://wiki.remilia.org/Farnsworth_House",
    source: "generated"
  },
  {
    label: "Formation (2021)",
    title: "BASEDRETARDGANG",
    url: "https://wiki.remilia.org/BASEDRETARDGANG#Formation_(2021)",
    source: "section"
  },
  {
    label: "Galaxy Train 999",
    title: "Galaxy Train 999",
    url: "https://wiki.remilia.org/Galaxy_Train_999",
    source: "generated"
  },
  {
    label: "Internet culture",
    title: "Baizuo",
    url: "https://wiki.remilia.org/Baizuo#Internet_culture",
    source: "section"
  },
  {
    label: "KALI/ACC reading",
    title: "Augustinian Accelerationism",
    url: "https://wiki.remilia.org/Augustinian_Accelerationism#KALI%2FACC_reading",
    source: "section"
  },
  {
    label: "Kindergarten Rug",
    title: "Kindergarten Rug",
    url: "https://wiki.remilia.org/Kindergarten_Rug",
    source: "generated"
  },
  {
    label: "Meedles Headband",
    title: "Meedles Headband",
    url: "https://wiki.remilia.org/Meedles_Headband",
    source: "generated"
  },
  {
    label: "NEET vanguardism",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity#NEET_vanguardism",
    source: "section"
  },
  {
    label: "Notable Examples",
    title: "Vulture Revisionism",
    url: "https://wiki.remilia.org/Vulture_Revisionism#Notable_Examples",
    source: "section"
  },
  {
    label: "OpenSea incident",
    title: "Matagonia Pullover",
    url: "https://wiki.remilia.org/Matagonia_Pullover#OpenSea_incident",
    source: "section"
  },
  {
    label: "PewDiePie Bridge",
    title: "PewDiePie Bridge",
    url: "https://wiki.remilia.org/PewDiePie_Bridge",
    source: "generated"
  },
  {
    label: "Remilia-Con 2023",
    title: "Remilia-Con 2023",
    url: "https://wiki.remilia.org/Remilia-Con_2023",
    source: "generated"
  },
  {
    label: "Remilia01 (2023)",
    title: "Remilia01 (2023)",
    url: "https://wiki.remilia.org/Remilia01_(2023)",
    source: "generated"
  },
  {
    label: "Rick Owens Store",
    title: "Rick Owens Store",
    url: "https://wiki.remilia.org/Rick_Owens_Store",
    source: "generated"
  },
  {
    label: "Sol Brah Save Me",
    title: "Sol Brah Save Me",
    url: "https://wiki.remilia.org/Sol_Brah_Save_Me",
    source: "generated"
  },
  {
    label: "Starstooth Check",
    title: "Starstooth Check",
    url: "https://wiki.remilia.org/Starstooth_Check",
    source: "generated"
  },
  {
    label: "Streisand effect",
    title: "Streisand deflect",
    url: "https://wiki.remilia.org/Streisand_deflect#Streisand_effect",
    source: "section"
  },
  {
    label: "The Grand Canyon",
    title: "The Grand Canyon",
    url: "https://wiki.remilia.org/The_Grand_Canyon",
    source: "generated"
  },
  {
    label: "The New Internet",
    title: "The New Internet",
    url: "https://wiki.remilia.org/The_New_Internet",
    source: "generated"
  },
  {
    label: "The Pacific Turn",
    title: "The Pacific Turn",
    url: "https://wiki.remilia.org/The_Pacific_Turn",
    source: "generated"
  },
  {
    label: "Yayo Corporation",
    title: "Yayo Corporation",
    url: "https://wiki.remilia.org/Yayo_Corporation",
    source: "generated"
  },
  {
    label: "YAYO Supplements",
    title: "YAYO Supplements",
    url: "https://wiki.remilia.org/YAYO_Supplements",
    source: "generated"
  },
  {
    label: "Accelerationism",
    title: "Accelerationism",
    url: "https://wiki.remilia.org/Accelerationism",
    source: "generated"
  },
  {
    label: "American Psycho",
    title: "American Psycho",
    url: "https://wiki.remilia.org/American_Psycho",
    source: "generated"
  },
  {
    label: "BASEDRETARDGANG",
    title: "BASEDRETARDGANG",
    url: "https://wiki.remilia.org/BASEDRETARDGANG",
    source: "generated"
  },
  {
    label: "Bosozuku Jacket",
    title: "Bosozuku Jacket",
    url: "https://wiki.remilia.org/Bosozuku_Jacket",
    source: "generated"
  },
  {
    label: "Canal St Subway",
    title: "Canal St Subway",
    url: "https://wiki.remilia.org/Canal_St_Subway",
    source: "generated"
  },
  {
    label: "Cultural impact",
    title: "2024 Election Vibe Shift",
    url: "https://wiki.remilia.org/2024_Election_Vibe_Shift#Cultural_impact",
    source: "section"
  },
  {
    label: "Dasha Nekrasova",
    title: "Dasha Nekrasova",
    url: "https://wiki.remilia.org/Dasha_Nekrasova",
    source: "generated"
  },
  {
    label: "Fang vs Fuentes",
    title: "Fang vs Fuentes",
    url: "https://wiki.remilia.org/Fang_vs_Fuentes",
    source: "generated"
  },
  {
    label: "FRUiTS Magazine",
    title: "FRUiTS Magazine",
    url: "https://wiki.remilia.org/FRUiTS_Magazine",
    source: "generated"
  },
  {
    label: "Left-hand style",
    title: "Left-hand style",
    url: "https://wiki.remilia.org/Left-hand_style",
    source: "generated"
  },
  {
    label: "License details",
    title: "Viral Public License",
    url: "https://wiki.remilia.org/Viral_Public_License#License_details",
    source: "section"
  },
  {
    label: "Lightning Field",
    title: "Lightning Field",
    url: "https://wiki.remilia.org/Lightning_Field",
    source: "generated"
  },
  {
    label: "Malenciaga Neon",
    title: "Malenciaga Neon",
    url: "https://wiki.remilia.org/Malenciaga_Neon",
    source: "generated"
  },
  {
    label: "Meta:Quickstart",
    title: "Meta:Quickstart",
    url: "https://wiki.remilia.org/Meta%3AQuickstart",
    source: "generated"
  },
  {
    label: "Milady Maker/ko",
    title: "Milady Maker/ko",
    url: "https://wiki.remilia.org/Milady_Maker%2Fko",
    source: "generated"
  },
  {
    label: "Miladycraft 1.4",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Miladycraft_1.4",
    source: "section"
  },
  {
    label: "Miladycraft 1.5",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Miladycraft_1.5",
    source: "section"
  },
  {
    label: "Neo-Orientalism",
    title: "Neo-Orientalism",
    url: "https://wiki.remilia.org/Neo-Orientalism",
    source: "generated"
  },
  {
    label: "NFT collections",
    title: "Oekaki Connect",
    url: "https://wiki.remilia.org/Oekaki_Connect#NFT_collections",
    source: "section"
  },
  {
    label: "Post-Authorship",
    title: "Post-Authorship",
    url: "https://wiki.remilia.org/Post-Authorship",
    source: "generated"
  },
  {
    label: "Rainforest Cafe",
    title: "Rainforest Cafe",
    url: "https://wiki.remilia.org/Rainforest_Cafe",
    source: "generated"
  },
  {
    label: "Remilia Atelier",
    title: "Remilia Atelier",
    url: "https://wiki.remilia.org/Remilia_Atelier",
    source: "generated"
  },
  {
    label: "Remilia Burzaco",
    title: "Remilia Burzaco",
    url: "https://wiki.remilia.org/Remilia_Burzaco",
    source: "generated"
  },
  {
    label: "Starbucks Kyoto",
    title: "Starbucks Kyoto",
    url: "https://wiki.remilia.org/Starbucks_Kyoto",
    source: "generated"
  },
  {
    label: "Trump Apartment",
    title: "Trump Apartment",
    url: "https://wiki.remilia.org/Trump_Apartment",
    source: "generated"
  },
  {
    label: "Versace Mansion",
    title: "Versace Mansion",
    url: "https://wiki.remilia.org/Versace_Mansion",
    source: "generated"
  },
  {
    label: "$100,000 ficus",
    title: "Tim Clancy",
    url: "https://wiki.remilia.org/Tim_Clancy#%24100%2C000_ficus",
    source: "section"
  },
  {
    label: "Adams Yosemite",
    title: "Adams Yosemite",
    url: "https://wiki.remilia.org/Adams_Yosemite",
    source: "generated"
  },
  {
    label: "Avant NFT Wave",
    title: "Avant NFT Wave",
    url: "https://wiki.remilia.org/Avant_NFT_Wave",
    source: "generated"
  },
  {
    label: "Baseball Field",
    title: "Baseball Field",
    url: "https://wiki.remilia.org/Baseball_Field",
    source: "generated"
  },
  {
    label: "Black Mesa Mod",
    title: "Black Mesa Mod",
    url: "https://wiki.remilia.org/Black_Mesa_Mod",
    source: "generated"
  },
  {
    label: "Charlotte Fang",
    title: "Charlotte Fang",
    url: "https://wiki.remilia.org/Charlotte_Fang",
    source: "generated"
  },
  {
    label: "Chineseposting",
    title: "Chineseposting",
    url: "https://wiki.remilia.org/Chineseposting",
    source: "generated"
  },
  {
    label: "Cobain Glasses",
    title: "Cobain Glasses",
    url: "https://wiki.remilia.org/Cobain_Glasses",
    source: "generated"
  },
  {
    label: "Cracker Barrel",
    title: "Cracker Barrel",
    url: "https://wiki.remilia.org/Cracker_Barrel",
    source: "generated"
  },
  {
    label: "Cultural logic",
    title: "Neo-Orientalism",
    url: "https://wiki.remilia.org/Neo-Orientalism#Cultural_logic",
    source: "section"
  },
  {
    label: "Denim Fish Cap",
    title: "Denim Fish Cap",
    url: "https://wiki.remilia.org/Denim_Fish_Cap",
    source: "generated"
  },
  {
    label: "ERC-20 support",
    title: "Scatter",
    url: "https://wiki.remilia.org/Scatter#ERC-20_support",
    source: "section"
  },
  {
    label: "Garett Caramel",
    title: "Garett Caramel",
    url: "https://wiki.remilia.org/Garett_Caramel",
    source: "generated"
  },
  {
    label: "Genshin Impact",
    title: "Genshin Impact",
    url: "https://wiki.remilia.org/Genshin_Impact",
    source: "generated"
  },
  {
    label: "Honda NSX 1993",
    title: "Honda NSX 1993",
    url: "https://wiki.remilia.org/Honda_NSX_1993",
    source: "generated"
  },
  {
    label: "Kagami Academy",
    title: "Kagami Academy",
    url: "https://wiki.remilia.org/Kagami_Academy",
    source: "generated"
  },
  {
    label: "Lefthand style",
    title: "Lefthand style",
    url: "https://wiki.remilia.org/Lefthand_style",
    source: "generated"
  },
  {
    label: "Madness Combat",
    title: "Madness Combat",
    url: "https://wiki.remilia.org/Madness_Combat",
    source: "generated"
  },
  {
    label: "Milady 3d Fumo",
    title: "Milady 3d Fumo",
    url: "https://wiki.remilia.org/Milady_3d_Fumo",
    source: "generated"
  },
  {
    label: "Milady culture",
    title: "Milady culture",
    url: "https://wiki.remilia.org/Milady_culture",
    source: "generated"
  },
  {
    label: "Miteryx Beanie",
    title: "Miteryx Beanie",
    url: "https://wiki.remilia.org/Miteryx_Beanie",
    source: "generated"
  },
  {
    label: "Nobu Palo Alto",
    title: "Nobu Palo Alto",
    url: "https://wiki.remilia.org/Nobu_Palo_Alto",
    source: "generated"
  },
  {
    label: "Oekaki Connect",
    title: "Oekaki Connect",
    url: "https://wiki.remilia.org/Oekaki_Connect",
    source: "generated"
  },
  {
    label: "Pixelady Maker",
    title: "Pixelady Maker",
    url: "https://wiki.remilia.org/Pixelady_Maker",
    source: "generated"
  },
  {
    label: "Post-cancelled",
    title: "Post-cancelled",
    url: "https://wiki.remilia.org/Post-cancelled",
    source: "generated"
  },
  {
    label: "Remilia Heaven",
    title: "Remilia Heaven",
    url: "https://wiki.remilia.org/Remilia_Heaven",
    source: "generated"
  },
  {
    label: "Remilio Babies",
    title: "Remilio Babies",
    url: "https://wiki.remilia.org/Remilio_Babies",
    source: "generated"
  },
  {
    label: "Schizomorphism",
    title: "Schizomorphism",
    url: "https://wiki.remilia.org/Schizomorphism",
    source: "generated"
  },
  {
    label: "Stationthisbot",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot",
    source: "generated"
  },
  {
    label: "Super Compound",
    title: "Super Compound",
    url: "https://wiki.remilia.org/Super_Compound",
    source: "generated"
  },
  {
    label: "WTC Restaurant",
    title: "WTC Restaurant",
    url: "https://wiki.remilia.org/WTC_Restaurant",
    source: "generated"
  },
  {
    label: "Anathleticism",
    title: "Anathleticism",
    url: "https://wiki.remilia.org/Anathleticism",
    source: "generated"
  },
  {
    label: "Bowling Shirt",
    title: "Bowling Shirt",
    url: "https://wiki.remilia.org/Bowling_Shirt",
    source: "generated"
  },
  {
    label: "Cultural role",
    title: "Normie",
    url: "https://wiki.remilia.org/Normie#Cultural_role",
    source: "section"
  },
  {
    label: "Curtis Yarvin",
    title: "Curtis Yarvin",
    url: "https://wiki.remilia.org/Curtis_Yarvin",
    source: "generated"
  },
  {
    label: "Easter Island",
    title: "Easter Island",
    url: "https://wiki.remilia.org/Easter_Island",
    source: "generated"
  },
  {
    label: "Film01 (2023)",
    title: "Film01 (2023)",
    url: "https://wiki.remilia.org/Film01_(2023)",
    source: "generated"
  },
  {
    label: "FRUiTS MiLADY",
    title: "FRUiTS MiLADY",
    url: "https://wiki.remilia.org/FRUiTS_MiLADY",
    source: "generated"
  },
  {
    label: "Girl Necklace",
    title: "Girl Necklace",
    url: "https://wiki.remilia.org/Girl_Necklace",
    source: "generated"
  },
  {
    label: "Hyperrealtime",
    title: "Hyperrealtime",
    url: "https://wiki.remilia.org/Hyperrealtime",
    source: "generated"
  },
  {
    label: "Imperial City",
    title: "Imperial City",
    url: "https://wiki.remilia.org/Imperial_City",
    source: "generated"
  },
  {
    label: "Larry Glasses",
    title: "Larry Glasses",
    url: "https://wiki.remilia.org/Larry_Glasses",
    source: "generated"
  },
  {
    label: "Looming China",
    title: "Looming China",
    url: "https://wiki.remilia.org/Looming_China",
    source: "generated"
  },
  {
    label: "Milady Cancel",
    title: "Milady Cancel",
    url: "https://wiki.remilia.org/Milady_Cancel",
    source: "generated"
  },
  {
    label: "Milady Sonora",
    title: "Milady Sonora",
    url: "https://wiki.remilia.org/Milady_Sonora",
    source: "generated"
  },
  {
    label: "Milady Traits",
    title: "Milady Traits",
    url: "https://wiki.remilia.org/Milady_Traits",
    source: "generated"
  },
  {
    label: "Millennialism",
    title: "Millennialism",
    url: "https://wiki.remilia.org/Millennialism",
    source: "generated"
  },
  {
    label: "Polar Express",
    title: "Polar Express",
    url: "https://wiki.remilia.org/Polar_Express",
    source: "generated"
  },
  {
    label: "Post-identity",
    title: "Post-identity",
    url: "https://wiki.remilia.org/Post-identity",
    source: "generated"
  },
  {
    label: "Remix culture",
    title: "Post-Authorship",
    url: "https://wiki.remilia.org/Post-Authorship#Remix_culture",
    source: "section"
  },
  {
    label: "Rothko Chapel",
    title: "Rothko Chapel",
    url: "https://wiki.remilia.org/Rothko_Chapel",
    source: "generated"
  },
  {
    label: "Schizocollage",
    title: "Schizocollage",
    url: "https://wiki.remilia.org/Schizocollage",
    source: "generated"
  },
  {
    label: "Skull Sweater",
    title: "Skull Sweater",
    url: "https://wiki.remilia.org/Skull_Sweater",
    source: "generated"
  },
  {
    label: "The Cathedral",
    title: "The Cathedral",
    url: "https://wiki.remilia.org/The_Cathedral",
    source: "generated"
  },
  {
    label: "Why Be Racist",
    title: "Why Be Racist",
    url: "https://wiki.remilia.org/Why_Be_Racist",
    source: "generated"
  },
  {
    label: "\uBD09\uD074\uB7EC (Bonkler)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EB%B4%89%ED%81%B4%EB%9F%AC_(Bonkler)",
    source: "section"
  },
  {
    label: "\uC704\uAE30\uC640 \uD68C\uBCF5 (2023)",
    title: "Remilia Corporation/ko",
    url: "https://wiki.remilia.org/Remilia_Corporation%2Fko#%EC%9C%84%EA%B8%B0%EC%99%80_%ED%9A%8C%EB%B3%B5_(2023)",
    source: "section"
  },
  {
    label: "Angelicism01",
    title: "Angelicism01",
    url: "https://wiki.remilia.org/Angelicism01",
    source: "generated"
  },
  {
    label: "Bonkler 9/11",
    title: "Bonkler 9/11",
    url: "https://wiki.remilia.org/Bonkler_9%2F11",
    source: "generated"
  },
  {
    label: "Cactus Shirt",
    title: "Cactus Shirt",
    url: "https://wiki.remilia.org/Cactus_Shirt",
    source: "generated"
  },
  {
    label: "Chrome Cross",
    title: "Chrome Cross",
    url: "https://wiki.remilia.org/Chrome_Cross",
    source: "generated"
  },
  {
    label: "Dimes Square",
    title: "Dimes Square",
    url: "https://wiki.remilia.org/Dimes_Square",
    source: "generated"
  },
  {
    label: "ETH Necklace",
    title: "ETH Necklace",
    url: "https://wiki.remilia.org/ETH_Necklace",
    source: "generated"
  },
  {
    label: "Meline Teddy",
    title: "Meline Teddy",
    url: "https://wiki.remilia.org/Meline_Teddy",
    source: "generated"
  },
  {
    label: "Milady Jihad",
    title: "Milady Jihad",
    url: "https://wiki.remilia.org/Milady_Jihad",
    source: "generated"
  },
  {
    label: "Milady Maker",
    title: "Milady Maker",
    url: "https://wiki.remilia.org/Milady_Maker",
    source: "generated"
  },
  {
    label: "Milady Raves",
    title: "Milady Raves",
    url: "https://wiki.remilia.org/Milady_Raves",
    source: "generated"
  },
  {
    label: "New Internet",
    title: "New Internet",
    url: "https://wiki.remilia.org/New_Internet",
    source: "generated"
  },
  {
    label: "Paris Hilton",
    title: "Paris Hilton",
    url: "https://wiki.remilia.org/Paris_Hilton",
    source: "generated"
  },
  {
    label: "Pearly Gates",
    title: "Pearly Gates",
    url: "https://wiki.remilia.org/Pearly_Gates",
    source: "generated"
  },
  {
    label: "Quake ZTNDM3",
    title: "Quake ZTNDM3",
    url: "https://wiki.remilia.org/Quake_ZTNDM3",
    source: "generated"
  },
  {
    label: "Radical Love",
    title: "Radical Love",
    url: "https://wiki.remilia.org/Radical_Love",
    source: "generated"
  },
  {
    label: "Remilia Blue",
    title: "Remilia Blue",
    url: "https://wiki.remilia.org/Remilia_Blue",
    source: "generated"
  },
  {
    label: "RemiliaStats",
    title: "RemiliaStats",
    url: "https://wiki.remilia.org/RemiliaStats",
    source: "generated"
  },
  {
    label: "Shoichi Aoki",
    title: "Shoichi Aoki",
    url: "https://wiki.remilia.org/Shoichi_Aoki",
    source: "generated"
  },
  {
    label: "Six Precepts",
    title: "Six Precepts",
    url: "https://wiki.remilia.org/Six_Precepts",
    source: "generated"
  },
  {
    label: "Soccer Field",
    title: "Soccer Field",
    url: "https://wiki.remilia.org/Soccer_Field",
    source: "generated"
  },
  {
    label: "Squigglecore",
    title: "Squigglecore",
    url: "https://wiki.remilia.org/Squigglecore",
    source: "generated"
  },
  {
    label: "Traitmaxxing",
    title: "Traitmaxxing",
    url: "https://wiki.remilia.org/Traitmaxxing",
    source: "generated"
  },
  {
    label: "Villa Savoye",
    title: "Villa Savoye",
    url: "https://wiki.remilia.org/Villa_Savoye",
    source: "generated"
  },
  {
    label: "Apple Store",
    title: "Apple Store",
    url: "https://wiki.remilia.org/Apple_Store",
    source: "generated"
  },
  {
    label: "Banners NFT",
    title: "Banners NFT",
    url: "https://wiki.remilia.org/Banners_NFT",
    source: "generated"
  },
  {
    label: "Beetle Game",
    title: "Beetle Game",
    url: "https://wiki.remilia.org/Beetle_Game",
    source: "generated"
  },
  {
    label: "Beetle Wiki",
    title: "Beetle Wiki",
    url: "https://wiki.remilia.org/Beetle_Wiki",
    source: "generated"
  },
  {
    label: "Bioleninism",
    title: "Bioleninism",
    url: "https://wiki.remilia.org/Bioleninism",
    source: "generated"
  },
  {
    label: "Burned Furs",
    title: "Burned Furs",
    url: "https://wiki.remilia.org/Burned_Furs",
    source: "generated"
  },
  {
    label: "CHEESEWORLD",
    title: "CHEESEWORLD",
    url: "https://wiki.remilia.org/CHEESEWORLD",
    source: "generated"
  },
  {
    label: "Elena Velez",
    title: "Elena Velez",
    url: "https://wiki.remilia.org/Elena_Velez",
    source: "generated"
  },
  {
    label: "God's Remix",
    title: "God's Remix",
    url: "https://wiki.remilia.org/God's_Remix",
    source: "generated"
  },
  {
    label: "IQ shredder",
    title: "IQ shredder",
    url: "https://wiki.remilia.org/IQ_shredder",
    source: "generated"
  },
  {
    label: "Jadeposting",
    title: "Jadeposting",
    url: "https://wiki.remilia.org/Jadeposting",
    source: "generated"
  },
  {
    label: "Maf Creeper",
    title: "Maf Creeper",
    url: "https://wiki.remilia.org/Maf_Creeper",
    source: "generated"
  },
  {
    label: "Mape Hoodie",
    title: "Mape Hoodie",
    url: "https://wiki.remilia.org/Mape_Hoodie",
    source: "generated"
  },
  {
    label: "Milady Zine",
    title: "Milady Zine",
    url: "https://wiki.remilia.org/Milady_Zine",
    source: "generated"
  },
  {
    label: "Miladycraft",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft",
    source: "generated"
  },
  {
    label: "Model Train",
    title: "Model Train",
    url: "https://wiki.remilia.org/Model_Train",
    source: "generated"
  },
  {
    label: "New Net Art",
    title: "New Net Art",
    url: "https://wiki.remilia.org/New_Net_Art",
    source: "generated"
  },
  {
    label: "Oh... I See",
    title: "Oh... I See",
    url: "https://wiki.remilia.org/Oh..._I_See",
    source: "generated"
  },
  {
    label: "Padded Cell",
    title: "Padded Cell",
    url: "https://wiki.remilia.org/Padded_Cell",
    source: "generated"
  },
  {
    label: "Posting Art",
    title: "Posting Art",
    url: "https://wiki.remilia.org/Posting_Art",
    source: "generated"
  },
  {
    label: "Prada Marfa",
    title: "Prada Marfa",
    url: "https://wiki.remilia.org/Prada_Marfa",
    source: "generated"
  },
  {
    label: "Remilia Red",
    title: "Remilia Red",
    url: "https://wiki.remilia.org/Remilia_Red",
    source: "generated"
  },
  {
    label: "Scatter API",
    title: "Scatter",
    url: "https://wiki.remilia.org/Scatter#Scatter_API",
    source: "section"
  },
  {
    label: "Somewheresy",
    title: "Somewheresy",
    url: "https://wiki.remilia.org/Somewheresy",
    source: "generated"
  },
  {
    label: "Summer Home",
    title: "Summer Home",
    url: "https://wiki.remilia.org/Summer_Home",
    source: "generated"
  },
  {
    label: "Tomato Town",
    title: "Tomato Town",
    url: "https://wiki.remilia.org/Tomato_Town",
    source: "generated"
  },
  {
    label: "Trait Error",
    title: "Mottega Sunglasses Yellow",
    url: "https://wiki.remilia.org/Mottega_Sunglasses_Yellow#Trait_Error",
    source: "section"
  },
  {
    label: "UN Assembly",
    title: "UN Assembly",
    url: "https://wiki.remilia.org/UN_Assembly",
    source: "generated"
  },
  {
    label: "Wartime PFP",
    title: "Wartime PFP",
    url: "https://wiki.remilia.org/Wartime_PFP",
    source: "generated"
  },
  {
    label: "XCELA Green",
    title: "XCELA Green",
    url: "https://wiki.remilia.org/XCELA_Green",
    source: "generated"
  },
  {
    label: "XCELA Group",
    title: "XCELA Group",
    url: "https://wiki.remilia.org/XCELA_Group",
    source: "generated"
  },
  {
    label: "Anor Londo",
    title: "Anor Londo",
    url: "https://wiki.remilia.org/Anor_Londo",
    source: "generated"
  },
  {
    label: "Apocalypse",
    title: "Apocalypse",
    url: "https://wiki.remilia.org/Apocalypse",
    source: "generated"
  },
  {
    label: "Celine Dog",
    title: "Celine Dog",
    url: "https://wiki.remilia.org/Celine_Dog",
    source: "generated"
  },
  {
    label: "Chemtrails",
    title: "Chemtrails",
    url: "https://wiki.remilia.org/Chemtrails",
    source: "generated"
  },
  {
    label: "Chore Coat",
    title: "Chore Coat",
    url: "https://wiki.remilia.org/Chore_Coat",
    source: "generated"
  },
  {
    label: "Clavicular",
    title: "Clavicular",
    url: "https://wiki.remilia.org/Clavicular",
    source: "generated"
  },
  {
    label: "CULT token",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia#CULT_token",
    source: "section"
  },
  {
    label: "Damon Rush",
    title: "Damon Rush",
    url: "https://wiki.remilia.org/Damon_Rush",
    source: "generated"
  },
  {
    label: "Guggenheim",
    title: "Guggenheim",
    url: "https://wiki.remilia.org/Guggenheim",
    source: "generated"
  },
  {
    label: "Harblinger",
    title: "Harblinger",
    url: "https://wiki.remilia.org/Harblinger",
    source: "generated"
  },
  {
    label: "Hurt hapas",
    title: "Hurt hapas",
    url: "https://wiki.remilia.org/Hurt_hapas",
    source: "generated"
  },
  {
    label: "Hyperborea",
    title: "Hyperborea",
    url: "https://wiki.remilia.org/Hyperborea",
    source: "generated"
  },
  {
    label: "Jesus Tank",
    title: "Jesus Tank",
    url: "https://wiki.remilia.org/Jesus_Tank",
    source: "generated"
  },
  {
    label: "Kanye Room",
    title: "Kanye Room",
    url: "https://wiki.remilia.org/Kanye_Room",
    source: "generated"
  },
  {
    label: "Kemonokaki",
    title: "Kemonokaki",
    url: "https://wiki.remilia.org/Kemonokaki",
    source: "generated"
  },
  {
    label: "Kossphones",
    title: "Kossphones",
    url: "https://wiki.remilia.org/Kossphones",
    source: "generated"
  },
  {
    label: "Maf Rothko",
    title: "Maf Rothko",
    url: "https://wiki.remilia.org/Maf_Rothko",
    source: "generated"
  },
  {
    label: "Nevada Tan",
    title: "Nevada Tan",
    url: "https://wiki.remilia.org/Nevada_Tan",
    source: "generated"
  },
  {
    label: "Ninja Room",
    title: "Ninja Room",
    url: "https://wiki.remilia.org/Ninja_Room",
    source: "generated"
  },
  {
    label: "Nobu Miami",
    title: "Nobu Miami",
    url: "https://wiki.remilia.org/Nobu_Miami",
    source: "generated"
  },
  {
    label: "RemiliaNET",
    title: "RemiliaNET",
    url: "https://wiki.remilia.org/RemiliaNET",
    source: "generated"
  },
  {
    label: "Silk Shirt",
    title: "Silk Shirt",
    url: "https://wiki.remilia.org/Silk_Shirt",
    source: "generated"
  },
  {
    label: "Sonya Qafi",
    title: "Sonya Qafi",
    url: "https://wiki.remilia.org/Sonya_Qafi",
    source: "generated"
  },
  {
    label: "Sunglasses",
    title: "Sunglasses",
    url: "https://wiki.remilia.org/Sunglasses",
    source: "generated"
  },
  {
    label: "Tim Clancy",
    title: "Tim Clancy",
    url: "https://wiki.remilia.org/Tim_Clancy",
    source: "generated"
  },
  {
    label: "Vibe Shift",
    title: "Vibe Shift",
    url: "https://wiki.remilia.org/Vibe_Shift",
    source: "generated"
  },
  {
    label: "Windows 98",
    title: "Windows 98",
    url: "https://wiki.remilia.org/Windows_98",
    source: "generated"
  },
  {
    label: "Workin Cap",
    title: "Workin Cap",
    url: "https://wiki.remilia.org/Workin_Cap",
    source: "generated"
  },
  {
    label: "YY Glasses",
    title: "YY Glasses",
    url: "https://wiki.remilia.org/YY_Glasses",
    source: "generated"
  },
  {
    label: "Alien Hat",
    title: "Alien Hat",
    url: "https://wiki.remilia.org/Alien_Hat",
    source: "generated"
  },
  {
    label: "Avant NFT",
    title: "Avant NFT",
    url: "https://wiki.remilia.org/Avant_NFT",
    source: "generated"
  },
  {
    label: "Backrooms",
    title: "Backrooms",
    url: "https://wiki.remilia.org/Backrooms",
    source: "generated"
  },
  {
    label: "Beetleboy",
    title: "Beetleboy",
    url: "https://wiki.remilia.org/Beetleboy",
    source: "generated"
  },
  {
    label: "Buckethat",
    title: "Buckethat",
    url: "https://wiki.remilia.org/Buckethat",
    source: "generated"
  },
  {
    label: "Chainlink",
    title: "Chainlink",
    url: "https://wiki.remilia.org/Chainlink",
    source: "generated"
  },
  {
    label: "Chinatown",
    title: "Chinatown",
    url: "https://wiki.remilia.org/Chinatown",
    source: "generated"
  },
  {
    label: "Chloe21e8",
    title: "Chloe21e8",
    url: "https://wiki.remilia.org/Chloe21e8",
    source: "generated"
  },
  {
    label: "Firstslop",
    title: "Firstslop",
    url: "https://wiki.remilia.org/Firstslop",
    source: "generated"
  },
  {
    label: "Ibn Sonya",
    title: "Ibn Sonya",
    url: "https://wiki.remilia.org/Ibn_Sonya",
    source: "generated"
  },
  {
    label: "IOS Ocean",
    title: "IOS Ocean",
    url: "https://wiki.remilia.org/IOS_Ocean",
    source: "generated"
  },
  {
    label: "Lain Room",
    title: "Lain Room",
    url: "https://wiki.remilia.org/Lain_Room",
    source: "generated"
  },
  {
    label: "Manhattan",
    title: "Manhattan",
    url: "https://wiki.remilia.org/Manhattan",
    source: "generated"
  },
  {
    label: "Minecraft",
    title: "Minecraft",
    url: "https://wiki.remilia.org/Minecraft",
    source: "generated"
  },
  {
    label: "MWO Shirt",
    title: "MWO Shirt",
    url: "https://wiki.remilia.org/MWO_Shirt",
    source: "generated"
  },
  {
    label: "Nick Land",
    title: "Nick Land",
    url: "https://wiki.remilia.org/Nick_Land",
    source: "generated"
  },
  {
    label: "Nochillio",
    title: "Nochillio",
    url: "https://wiki.remilia.org/Nochillio",
    source: "generated"
  },
  {
    label: "Oni Light",
    title: "Oni Light",
    url: "https://wiki.remilia.org/Oni_Light",
    source: "generated"
  },
  {
    label: "Punk Rock",
    title: "Punk Rock",
    url: "https://wiki.remilia.org/Punk_Rock",
    source: "generated"
  },
  {
    label: "Remilia01",
    title: "Remilia01",
    url: "https://wiki.remilia.org/Remilia01",
    source: "generated"
  },
  {
    label: "The Hellp",
    title: "The Hellp",
    url: "https://wiki.remilia.org/The_Hellp",
    source: "generated"
  },
  {
    label: "The Merge",
    title: "The Merge",
    url: "https://wiki.remilia.org/The_Merge",
    source: "generated"
  },
  {
    label: "The Oxbow",
    title: "The Oxbow",
    url: "https://wiki.remilia.org/The_Oxbow",
    source: "generated"
  },
  {
    label: "33reisen",
    title: "33reisen",
    url: "https://wiki.remilia.org/33reisen",
    source: "generated"
  },
  {
    label: "69 Pyrex",
    title: "69 Pyrex",
    url: "https://wiki.remilia.org/69_Pyrex",
    source: "generated"
  },
  {
    label: "Copyleft",
    title: "Copyleft",
    url: "https://wiki.remilia.org/Copyleft",
    source: "generated"
  },
  {
    label: "De dust2",
    title: "De dust2",
    url: "https://wiki.remilia.org/De_dust2",
    source: "generated"
  },
  {
    label: "Deathcel",
    title: "Deathcel",
    url: "https://wiki.remilia.org/Deathcel",
    source: "generated"
  },
  {
    label: "Eth Chan",
    title: "Eth Chan",
    url: "https://wiki.remilia.org/Eth_Chan",
    source: "generated"
  },
  {
    label: "Hakutaku",
    title: "Hakutaku",
    url: "https://wiki.remilia.org/Hakutaku",
    source: "generated"
  },
  {
    label: "KALI/ACC",
    title: "KALI/ACC",
    url: "https://wiki.remilia.org/KALI%2FACC",
    source: "generated"
  },
  {
    label: "Kerosene",
    title: "Kerosene",
    url: "https://wiki.remilia.org/Kerosene",
    source: "generated"
  },
  {
    label: "Moakleys",
    title: "Moakleys",
    url: "https://wiki.remilia.org/Moakleys",
    source: "generated"
  },
  {
    label: "Neochibi",
    title: "Neochibi",
    url: "https://wiki.remilia.org/Neochibi",
    source: "generated"
  },
  {
    label: "Notebook",
    title: "Notebook",
    url: "https://wiki.remilia.org/Notebook",
    source: "generated"
  },
  {
    label: "Oni Dark",
    title: "Oni Dark",
    url: "https://wiki.remilia.org/Oni_Dark",
    source: "generated"
  },
  {
    label: "Paradise",
    title: "Paradise",
    url: "https://wiki.remilia.org/Paradise",
    source: "generated"
  },
  {
    label: "Red Room",
    title: "Red Room",
    url: "https://wiki.remilia.org/Red_Room",
    source: "generated"
  },
  {
    label: "The Borg",
    title: "The Borg",
    url: "https://wiki.remilia.org/The_Borg",
    source: "generated"
  },
  {
    label: "Valhalla",
    title: "Valhalla",
    url: "https://wiki.remilia.org/Valhalla",
    source: "generated"
  },
  {
    label: "WTC Giza",
    title: "WTC Giza",
    url: "https://wiki.remilia.org/WTC_Giza",
    source: "generated"
  },
  {
    label: "YAYO NFT",
    title: "YAYO NFT",
    url: "https://wiki.remilia.org/YAYO_NFT",
    source: "generated"
  },
  {
    label: "2hollis",
    title: "2hollis",
    url: "https://wiki.remilia.org/2hollis",
    source: "generated"
  },
  {
    label: "Barrens",
    title: "Barrens",
    url: "https://wiki.remilia.org/Barrens",
    source: "generated"
  },
  {
    label: "Bonkler",
    title: "Bonkler",
    url: "https://wiki.remilia.org/Bonkler",
    source: "generated"
  },
  {
    label: "Equinox",
    title: "Equinox",
    url: "https://wiki.remilia.org/Equinox",
    source: "generated"
  },
  {
    label: "Estonia",
    title: "Estonia",
    url: "https://wiki.remilia.org/Estonia",
    source: "generated"
  },
  {
    label: "Exocore",
    title: "Exocore",
    url: "https://wiki.remilia.org/Exocore",
    source: "generated"
  },
  {
    label: "MegaETH",
    title: "MegaETH",
    url: "https://wiki.remilia.org/MegaETH",
    source: "generated"
  },
  {
    label: "Nyabeat",
    title: "Nyabeat",
    url: "https://wiki.remilia.org/Nyabeat",
    source: "generated"
  },
  {
    label: "Remilia",
    title: "Remilia",
    url: "https://wiki.remilia.org/Remilia",
    source: "generated"
  },
  {
    label: "Remilio",
    title: "Remilio",
    url: "https://wiki.remilia.org/Remilio",
    source: "generated"
  },
  {
    label: "Rugcore",
    title: "Rugcore",
    url: "https://wiki.remilia.org/Rugcore",
    source: "generated"
  },
  {
    label: "Scatter",
    title: "Scatter",
    url: "https://wiki.remilia.org/Scatter",
    source: "generated"
  },
  {
    label: "Shenmue",
    title: "Shenmue",
    url: "https://wiki.remilia.org/Shenmue",
    source: "generated"
  },
  {
    label: "Tamales",
    title: "Tamales",
    url: "https://wiki.remilia.org/Tamales",
    source: "generated"
  },
  {
    label: "Africa",
    title: "Africa",
    url: "https://wiki.remilia.org/Africa",
    source: "generated"
  },
  {
    label: "ATF HQ",
    title: "ATF HQ",
    url: "https://wiki.remilia.org/ATF_HQ",
    source: "generated"
  },
  {
    label: "Baizuo",
    title: "Baizuo",
    url: "https://wiki.remilia.org/Baizuo",
    source: "generated"
  },
  {
    label: "Bosnia",
    title: "Bosnia",
    url: "https://wiki.remilia.org/Bosnia",
    source: "generated"
  },
  {
    label: "Casino",
    title: "Casino",
    url: "https://wiki.remilia.org/Casino",
    source: "generated"
  },
  {
    label: "Clouds",
    title: "Clouds",
    url: "https://wiki.remilia.org/Clouds",
    source: "generated"
  },
  {
    label: "Desert",
    title: "Desert",
    url: "https://wiki.remilia.org/Desert",
    source: "generated"
  },
  {
    label: "Liz777",
    title: "Liz777",
    url: "https://wiki.remilia.org/Liz777",
    source: "generated"
  },
  {
    label: "Mashle",
    title: "Mashle",
    url: "https://wiki.remilia.org/Mashle",
    source: "generated"
  },
  {
    label: "Milady",
    title: "Milady",
    url: "https://wiki.remilia.org/Milady",
    source: "generated"
  },
  {
    label: "Normie",
    title: "Normie",
    url: "https://wiki.remilia.org/Normie",
    source: "generated"
  },
  {
    label: "Radbro",
    title: "Radbro",
    url: "https://wiki.remilia.org/Radbro",
    source: "generated"
  },
  {
    label: "Retart",
    title: "Retart",
    url: "https://wiki.remilia.org/Retart",
    source: "generated"
  },
  {
    label: "Shishi",
    title: "Shishi",
    url: "https://wiki.remilia.org/Shishi",
    source: "generated"
  },
  {
    label: "Stocks",
    title: "Stocks",
    url: "https://wiki.remilia.org/Stocks",
    source: "generated"
  },
  {
    label: "Taipei",
    title: "Taipei",
    url: "https://wiki.remilia.org/Taipei",
    source: "generated"
  },
  {
    label: "$CULT",
    title: "$CULT",
    url: "https://wiki.remilia.org/%24CULT",
    source: "generated"
  },
  {
    label: "$FUMO",
    title: "$FUMO",
    url: "https://wiki.remilia.org/%24FUMO",
    source: "generated"
  },
  {
    label: "$YAYO",
    title: "$YAYO",
    url: "https://wiki.remilia.org/%24YAYO",
    source: "generated"
  },
  {
    label: "Aspen",
    title: "Aspen",
    url: "https://wiki.remilia.org/Aspen",
    source: "generated"
  },
  {
    label: "Cache",
    title: "Cache",
    url: "https://wiki.remilia.org/Cache",
    source: "generated"
  },
  {
    label: "Douvy",
    title: "Douvy",
    url: "https://wiki.remilia.org/Douvy",
    source: "generated"
  },
  {
    label: "Dubai",
    title: "Dubai",
    url: "https://wiki.remilia.org/Dubai",
    source: "generated"
  },
  {
    label: "Gyaru",
    title: "Gyaru",
    url: "https://wiki.remilia.org/Gyaru",
    source: "generated"
  },
  {
    label: "Hypio",
    title: "Hypio",
    url: "https://wiki.remilia.org/Hypio",
    source: "generated"
  },
  {
    label: "Luxor",
    title: "Luxor",
    url: "https://wiki.remilia.org/Luxor",
    source: "generated"
  },
  {
    label: "Shiro",
    title: "Shiro",
    url: "https://wiki.remilia.org/Shiro",
    source: "generated"
  },
  {
    label: "Sneed",
    title: "Sneed",
    url: "https://wiki.remilia.org/Sneed",
    source: "generated"
  },
  {
    label: "Space",
    title: "Space",
    url: "https://wiki.remilia.org/Space",
    source: "generated"
  },
  {
    label: "Urbit",
    title: "Urbit",
    url: "https://wiki.remilia.org/Urbit",
    source: "generated"
  },
  {
    label: "Bihk",
    title: "Bihk",
    url: "https://wiki.remilia.org/Bihk",
    source: "generated"
  },
  {
    label: "HODL",
    title: "HODL",
    url: "https://wiki.remilia.org/HODL",
    source: "generated"
  },
  {
    label: "Miya",
    title: "Miya",
    url: "https://wiki.remilia.org/Miya",
    source: "generated"
  },
  {
    label: "Reef",
    title: "Reef",
    url: "https://wiki.remilia.org/Reef",
    source: "generated"
  },
  {
    label: "Rust",
    title: "Rust",
    url: "https://wiki.remilia.org/Rust",
    source: "generated"
  },
  {
    label: "Zorg",
    title: "Zorg",
    url: "https://wiki.remilia.org/Zorg",
    source: "generated"
  },
  {
    label: "MFA",
    title: "MFA",
    url: "https://wiki.remilia.org/MFA",
    source: "generated"
  },
  {
    label: "Moe",
    title: "Moe",
    url: "https://wiki.remilia.org/Moe",
    source: "generated"
  }
];

// src/features/wiki/concepts.json
var concepts_default = [
  {
    label: "milady pfp",
    title: "Milady Maker",
    url: "https://wiki.remilia.org/Milady_Maker"
  },
  {
    label: "milady pfps",
    title: "Milady Maker",
    url: "https://wiki.remilia.org/Milady_Maker"
  },
  {
    label: "milady avatar",
    title: "Milady Maker",
    url: "https://wiki.remilia.org/Milady_Maker"
  },
  {
    label: "milady avatars",
    title: "Milady Maker",
    url: "https://wiki.remilia.org/Milady_Maker"
  },
  {
    label: "milady rave",
    title: "Milady Raves",
    url: "https://wiki.remilia.org/Milady_Raves",
    priority: 20
  },
  {
    label: "milady raves",
    title: "Milady Raves",
    url: "https://wiki.remilia.org/Milady_Raves",
    priority: 20
  },
  {
    label: "milady rave praxis",
    title: "Milady Rave Praxis",
    url: "https://wiki.remilia.org/Milady_Rave_Praxis",
    priority: 25
  },
  {
    label: "33reisen",
    title: "33reisen",
    url: "https://wiki.remilia.org/33reisen",
    priority: 20
  },
  {
    label: "reisen",
    title: "33reisen",
    url: "https://wiki.remilia.org/33reisen",
    priority: 20
  },
  {
    label: "rabbithole",
    title: "Down the Milady Maker Rabbithole (2022)",
    url: "https://wiki.remilia.org/Down_the_Milady_Maker_Rabbithole_(2022)"
  },
  {
    label: "remilia corp",
    title: "Remilia Corporation",
    url: "https://wiki.remilia.org/Remilia_Corporation"
  },
  {
    label: "remilia collective",
    title: "Remilia Collective",
    url: "https://wiki.remilia.org/Remilia_Collective"
  },
  {
    label: "network spirituality",
    title: "Network Spirituality",
    url: "https://wiki.remilia.org/Network_Spirituality"
  },
  {
    label: "internet native",
    title: "Normie",
    url: "https://wiki.remilia.org/Normie#Contrast_with_remilian_or_Internet-Native_subjectivity"
  },
  {
    label: "internet-native",
    title: "Normie",
    url: "https://wiki.remilia.org/Normie#Contrast_with_remilian_or_Internet-Native_subjectivity"
  },
  {
    label: "new net art",
    title: "New Net Art",
    url: "https://wiki.remilia.org/New_Net_Art"
  },
  {
    label: "new internet",
    title: "New Internet",
    url: "https://wiki.remilia.org/New_Internet"
  },
  {
    label: "vibe shift",
    title: "Vibe Shift",
    url: "https://wiki.remilia.org/Vibe_Shift"
  },
  {
    label: "vibeshift",
    title: "Vibe Shift",
    url: "https://wiki.remilia.org/Vibe_Shift"
  },
  {
    label: "vulture revisionism",
    title: "Vulture Revisionism",
    url: "https://wiki.remilia.org/Vulture_Revisionism"
  },
  {
    label: "avant nft",
    title: "Avant NFT Wave",
    url: "https://wiki.remilia.org/Avant_NFT_Wave"
  },
  {
    label: "gay nft",
    title: "Vulture Revisionism",
    url: "https://wiki.remilia.org/Vulture_Revisionism#The_Avant_NFT_%2F_Gay_NFT_Controversy_(2023-2024)"
  },
  {
    label: "dark enlightenment",
    title: "Dark Enlightenment",
    url: "https://wiki.remilia.org/Dark_Enlightenment"
  },
  {
    label: "accelerationist realism",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism"
  },
  {
    label: "effective accelerationism",
    title: "Effective Accelerationism",
    url: "https://wiki.remilia.org/Effective_Accelerationism"
  },
  {
    label: "e/acc",
    title: "Effective Accelerationism",
    url: "https://wiki.remilia.org/Effective_Accelerationism"
  },
  {
    label: "left/acc",
    title: "Accelerationist Realism",
    url: "https://wiki.remilia.org/Accelerationist_Realism#Distinction_from_Left-Accelerationism_(LEFT%2FACC)"
  },
  {
    label: "kali/acc",
    title: "KALI/ACC Basilisk",
    url: "https://wiki.remilia.org/KALI%2FACC_Basilisk"
  },
  {
    label: "kali acc",
    title: "KALI/ACC Basilisk",
    url: "https://wiki.remilia.org/KALI%2FACC_Basilisk"
  },
  {
    label: "radical love",
    title: "Radical Love",
    url: "https://wiki.remilia.org/Radical_Love"
  },
  {
    label: "radical love through the end times",
    title: "Radical Love Through the End Times",
    url: "https://wiki.remilia.org/Radical_Love_Through_the_End_Times"
  },
  {
    label: "stratified literacy",
    title: "Stratified Literacy Theory",
    url: "https://wiki.remilia.org/Stratified_Literacy_Theory"
  },
  {
    label: "schizomorphism",
    title: "Schizomorphism",
    url: "https://wiki.remilia.org/Schizomorphism"
  },
  {
    label: "schizo posting",
    title: "Schizomorphism",
    url: "https://wiki.remilia.org/Schizomorphism"
  },
  {
    label: "schizoposting",
    title: "Schizomorphism",
    url: "https://wiki.remilia.org/Schizomorphism"
  },
  {
    label: "beetle wiki",
    title: "Beetle Wiki",
    url: "https://wiki.remilia.org/Beetle_Wiki"
  },
  {
    label: "miladycraft",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft"
  },
  {
    label: "milady modded alpha",
    title: "Miladycraft",
    url: "https://wiki.remilia.org/Miladycraft#Development%3A_milady_modded_alpha_(March_2022_%E2%80%93_april_2023)"
  },
  {
    label: "yayo corp",
    title: "Yayo Corporation",
    url: "https://wiki.remilia.org/Yayo_Corporation"
  },
  {
    label: "yayo corporation",
    title: "Yayo Corporation",
    url: "https://wiki.remilia.org/Yayo_Corporation"
  },
  {
    label: "cult coin",
    title: "$CULT",
    url: "https://wiki.remilia.org/%24CULT"
  },
  {
    label: "cultcoin",
    title: "$CULT",
    url: "https://wiki.remilia.org/%24CULT"
  },
  {
    label: "$cult pattern",
    pattern: "\\$cult\\b|\\bcult\\s*coin\\b|\\bcultcoin\\b",
    title: "$CULT",
    url: "https://wiki.remilia.org/%24CULT",
    priority: 30
  },
  {
    label: "fumo coin",
    title: "$FUMO",
    url: "https://wiki.remilia.org/%24FUMO"
  },
  {
    label: "$fumo pattern",
    pattern: "\\$fumo\\b|\\bfumo\\s*coin\\b|\\bfumocoin\\b",
    title: "$FUMO",
    url: "https://wiki.remilia.org/%24FUMO",
    priority: 30
  },
  {
    label: "yayo coin",
    title: "$YAYO",
    url: "https://wiki.remilia.org/%24YAYO"
  },
  {
    label: "$yayo pattern",
    pattern: "\\$yayo\\b|\\byayo\\s*coin\\b|\\byayocoin\\b",
    title: "$YAYO",
    url: "https://wiki.remilia.org/%24YAYO",
    priority: 30
  },
  {
    label: "milady number",
    pattern: "\\bmilady\\s*#?\\d{1,5}\\b",
    title: "Milady Maker",
    url: "https://wiki.remilia.org/Milady_Maker",
    priority: 25
  },
  {
    label: "remilio number",
    pattern: "\\bremilio\\s*#?\\d{1,5}\\b",
    title: "Remilio Babies",
    url: "https://wiki.remilia.org/Remilio_Babies",
    priority: 25
  },
  {
    label: "aesthetic",
    title: "Yayo Corporation",
    url: "https://wiki.remilia.org/Yayo_Corporation#Aesthetic",
    requiresContext: ["yayo", "milady", "remilia"],
    blockContext: ["context"],
    confidence: 45,
    priority: -5
  },
  {
    label: "hikki punks",
    title: "HIKKI PUNKS",
    url: "https://wiki.remilia.org/HIKKI_PUNKS"
  },
  {
    label: "hikki punks exit society",
    title: "HIKKI PUNKS EXIT SOCIETY SS2026",
    url: "https://wiki.remilia.org/HIKKI_PUNKS_EXIT_SOCIETY_SS2026"
  },
  {
    label: "xcela",
    title: "XCELA Group",
    url: "https://wiki.remilia.org/XCELA_Group"
  },
  {
    label: "stationthisbot",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot"
  },
  {
    label: "station this bot",
    title: "Stationthisbot",
    url: "https://wiki.remilia.org/Stationthisbot"
  },
  {
    label: "miyababy",
    title: "Miyababy",
    url: "https://wiki.remilia.org/Miyababy"
  },
  {
    label: "charlotte fang",
    title: "Charlotte Fang",
    url: "https://wiki.remilia.org/Charlotte_Fang"
  }
];

// src/features/wiki/matcher.ts
var generatedEntries = wiki_index_generated_default.map((entry) => ({ ...entry, priority: entry.priority ?? 0, source: entry.source ?? "generated" }));
var conceptEntries = concepts_default.map((entry) => ({ ...entry, priority: entry.priority ?? 10, source: entry.pattern ? "pattern" : entry.source ?? "curated" }));
var wikiEntries = normalizeEntries([...conceptEntries, ...generatedEntries]);
var compiledEntries = compileEntries(wikiEntries);
function createMatcher(localEntries = [], denyTerms = []) {
  const compiled = compileEntries(normalizeEntries([...localEntries, ...wikiEntries]));
  const denySet = new Set(denyTerms.map((term) => normalizeDenyTerm(term)));
  return (text, maxMatches) => findMatchesWithCompiled(text, maxMatches, compiled, denySet);
}
function normalizeEntries(entries) {
  return entries.filter((entry) => entry.label && entry.title && entry.url).sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || b.label.length - a.label.length || a.label.localeCompare(b.label));
}
function compileEntries(entries) {
  return entries.map((entry) => ({
    ...entry,
    label: entry.label,
    regex: entry.pattern ? new RegExp(entry.pattern, "giu") : buildPattern(entry.label),
    searchNeedle: entry.pattern ? "" : normalizeSearchNeedle(entry.label),
    isRegexConcept: Boolean(entry.pattern)
  }));
}
function findMatchesWithCompiled(text, maxMatches, entries, denyTerms) {
  if (!text.trim() || maxMatches <= 0) return [];
  const candidates = [];
  const lowerText = text.toLowerCase();
  for (const entry of entries) {
    if (denyTerms.has(normalizeDenyTerm(entry.label)) || denyTerms.has(normalizeDenyTerm(entry.title))) continue;
    if (entry.searchNeedle && !lowerText.includes(entry.searchNeedle)) continue;
    if (!passesContextGates(lowerText, entry)) continue;
    entry.regex.lastIndex = 0;
    let match;
    while (match = entry.regex.exec(text)) {
      const start = match.index + (entry.isRegexConcept ? 0 : match[1]?.length ?? 0);
      const matchedText = entry.isRegexConcept ? match[0] : match[2] ?? match[0];
      const end = start + matchedText.length;
      if (denyTerms.has(normalizeDenyTerm(text.slice(start, end)))) continue;
      candidates.push({ ...entry, start, end, text: text.slice(start, end) });
      if (match.index === entry.regex.lastIndex) entry.regex.lastIndex += 1;
    }
  }
  candidates.sort((a, b) => {
    const startDelta = a.start - b.start;
    if (startDelta) return startDelta;
    const lengthDelta = b.end - b.start - (a.end - a.start);
    if (lengthDelta) return lengthDelta;
    const priorityDelta = (b.priority ?? 0) - (a.priority ?? 0);
    if (priorityDelta) return priorityDelta;
    return (b.confidence ?? 100) - (a.confidence ?? 100);
  });
  const accepted = [];
  const usedTitles = /* @__PURE__ */ new Set();
  for (const candidate of candidates) {
    if (accepted.length >= maxMatches) break;
    if (usedTitles.has(candidate.title)) continue;
    if (accepted.some((match) => rangesOverlap(match, candidate))) continue;
    accepted.push(candidate);
    usedTitles.add(candidate.title);
  }
  return accepted.sort((a, b) => a.start - b.start);
}
function normalizeDenyTerm(value) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}
function normalizeSearchNeedle(value) {
  const tokens = value.toLowerCase().match(/[\p{L}\p{N}$]+/gu) ?? [];
  return tokens.sort((a, b) => b.length - a.length)[0] ?? "";
}
function passesContextGates(lowerText, entry) {
  if (entry.blockContext?.some((term) => lowerText.includes(term.toLowerCase()))) return false;
  if (!entry.requiresContext || entry.requiresContext.length === 0) return true;
  return entry.requiresContext.some((term) => lowerText.includes(term.toLowerCase()));
}
function buildPattern(label) {
  const escaped = escapeRegExp(label).replace(/\\ /g, "\\s+");
  const needsLeftBoundary = startsWithWord(label);
  const needsRightBoundary = endsWithWord(label);
  const left = needsLeftBoundary ? "(^|[^\\p{L}\\p{N}_])" : "()";
  const right = needsRightBoundary ? "(?=$|[^\\p{L}\\p{N}_])" : "";
  return new RegExp(`${left}(${escaped})${right}`, "giu");
}
function startsWithWord(value) {
  return /^[\p{L}\p{N}_]/u.test(value);
}
function endsWithWord(value) {
  return /[\p{L}\p{N}_]$/u.test(value);
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function rangesOverlap(a, b) {
  return a.start < b.end && b.start < a.end;
}

// src/features/wiki/preview.ts
var API = "https://wiki.remilia.org/api.php";
var CACHE_PREFIX = "remiliaWikiHyperlink.preview.";
var CACHE_TTL_MS = 1e3 * 60 * 60 * 24 * 14;
var HOVER_DELAY_MS = 250;
var activeCard = null;
var activeLink = null;
var hoverTimer = null;
var sidebarOpener = null;
var previewDelegationInstalled = false;
var dismissHandlersInstalled = false;
var previewSettingsProviders = /* @__PURE__ */ new WeakMap();
function configurePreviewSidebarOpener(opener) {
  sidebarOpener = opener;
}
function attachPreviewHandlers(link, settingsProvider) {
  previewSettingsProviders.set(link, settingsProvider);
  installPreviewDelegation();
}
function installPreviewDismissHandlers() {
  if (dismissHandlersInstalled) return;
  dismissHandlersInstalled = true;
  installPreviewDelegation();
  window.addEventListener("scroll", hidePreview, { passive: true });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hidePreview();
  });
}
function installPreviewDelegation() {
  if (previewDelegationInstalled) return;
  previewDelegationInstalled = true;
  document.addEventListener("mouseover", handlePreviewMouseOver, { passive: true });
  document.addEventListener("mouseout", handlePreviewMouseOut, { passive: true });
  document.addEventListener("focusin", handlePreviewFocusIn);
  document.addEventListener("focusout", handlePreviewFocusOut);
}
function handlePreviewMouseOver(event) {
  const link = previewLinkFromEvent(event);
  if (!link) return;
  if (event.relatedTarget instanceof Node && link.contains(event.relatedTarget)) return;
  const settingsProvider = previewSettingsProviders.get(link);
  if (settingsProvider) schedulePreview(link, settingsProvider);
}
function handlePreviewMouseOut(event) {
  const link = previewLinkFromEvent(event);
  if (!link) return;
  if (event.relatedTarget instanceof Node && link.contains(event.relatedTarget)) return;
  hidePreviewSoon();
}
function handlePreviewFocusIn(event) {
  const link = previewLinkFromEvent(event);
  if (!link) return;
  const settingsProvider = previewSettingsProviders.get(link);
  if (settingsProvider) schedulePreview(link, settingsProvider);
}
function handlePreviewFocusOut(event) {
  if (previewLinkFromEvent(event)) hidePreview();
}
function previewLinkFromEvent(event) {
  const target = event.target instanceof Element ? event.target : null;
  const link = target?.closest("a.remilia-wiki-link[data-wiki-title]");
  return link && previewSettingsProviders.has(link) ? link : null;
}
function schedulePreview(link, settingsProvider) {
  if (!settingsProvider().previewsEnabled) return;
  if (hoverTimer !== null) window.clearTimeout(hoverTimer);
  activeLink = link;
  hoverTimer = window.setTimeout(() => {
    hoverTimer = null;
    void showPreview(link);
  }, HOVER_DELAY_MS);
}
function hidePreviewSoon() {
  if (hoverTimer !== null) {
    window.clearTimeout(hoverTimer);
    hoverTimer = null;
  }
  window.setTimeout(() => {
    if (!activeCard?.matches(":hover")) hidePreview();
  }, 120);
}
function hidePreview() {
  if (hoverTimer !== null) {
    window.clearTimeout(hoverTimer);
    hoverTimer = null;
  }
  activeCard?.remove();
  activeCard = null;
  activeLink = null;
}
async function showPreview(link) {
  const title = link.dataset.wikiTitle;
  if (!title || activeLink !== link) return;
  const data = await getPreview(title, link.href);
  if (activeLink !== link) return;
  activeCard?.remove();
  activeCard = renderPreview(data);
  document.body.appendChild(activeCard);
  positionPreview(activeCard, link);
}
async function getPreview(title, fallbackUrl) {
  const cacheKey = `${CACHE_PREFIX}${fallbackUrl}`;
  const cached = await chrome.storage.local.get(cacheKey);
  const value = cached[cacheKey];
  if (value && Date.now() - value.cachedAt < CACHE_TTL_MS) return value;
  const fragment = extractFragment(fallbackUrl);
  if (fragment) {
    const sectionPreview = await getSectionPreview(title, fallbackUrl, fragment);
    if (sectionPreview) {
      await chrome.storage.local.set({ [cacheKey]: sectionPreview });
      return sectionPreview;
    }
  }
  const url = new URL(API);
  url.searchParams.set("action", "query");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  url.searchParams.set("prop", "extracts|pageimages|info");
  url.searchParams.set("inprop", "url");
  url.searchParams.set("exintro", "1");
  url.searchParams.set("explaintext", "1");
  url.searchParams.set("exchars", "420");
  url.searchParams.set("piprop", "thumbnail");
  url.searchParams.set("pithumbsize", "640");
  url.searchParams.set("redirects", "1");
  url.searchParams.set("titles", title);
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Preview fetch failed: ${response.status}`);
    const data = await response.json();
    const page = Object.values(data.query?.pages ?? {})[0];
    const preview = {
      title: page?.title || title,
      extract: cleanExtract(page?.extract) || "Open this Remilia Wiki article for more context.",
      url: page?.fullurl || fallbackUrl,
      thumbnail: page?.thumbnail?.source,
      cachedAt: Date.now()
    };
    await chrome.storage.local.set({ [cacheKey]: preview });
    return preview;
  } catch {
    return {
      title,
      extract: "Open this Remilia Wiki article for more context.",
      url: fallbackUrl,
      cachedAt: Date.now()
    };
  }
}
async function getSectionPreview(title, fallbackUrl, fragment) {
  try {
    const sectionsUrl = new URL(API);
    sectionsUrl.searchParams.set("action", "parse");
    sectionsUrl.searchParams.set("format", "json");
    sectionsUrl.searchParams.set("origin", "*");
    sectionsUrl.searchParams.set("page", title);
    sectionsUrl.searchParams.set("prop", "sections");
    sectionsUrl.searchParams.set("redirects", "1");
    const sectionsResponse = await fetch(sectionsUrl);
    if (!sectionsResponse.ok) return null;
    const sectionsData = await sectionsResponse.json();
    const decodedFragment = decodeURIComponent(fragment).replace(/\s+/g, "_");
    const section = sectionsData.parse?.sections?.find((item) => item.anchor === decodedFragment);
    if (!section) return null;
    const textUrl = new URL(API);
    textUrl.searchParams.set("action", "parse");
    textUrl.searchParams.set("format", "json");
    textUrl.searchParams.set("origin", "*");
    textUrl.searchParams.set("page", title);
    textUrl.searchParams.set("prop", "text");
    textUrl.searchParams.set("section", section.index);
    textUrl.searchParams.set("redirects", "1");
    const textResponse = await fetch(textUrl);
    if (!textResponse.ok) return null;
    const textData = await textResponse.json();
    const extract = htmlToText(textData.parse?.text?.["*"] || "");
    if (!extract) return null;
    return {
      title: `${title}: ${section.line}`,
      extract,
      url: fallbackUrl,
      cachedAt: Date.now()
    };
  } catch {
    return null;
  }
}
function renderPreview(data) {
  const card = document.createElement("aside");
  card.className = "remilia-wiki-preview";
  card.dataset.theme = isDarkTheme() ? "dark" : "light";
  card.setAttribute("role", "tooltip");
  if (data.thumbnail) {
    const image = document.createElement("img");
    image.className = "remilia-wiki-preview__image";
    image.src = data.thumbnail;
    image.alt = "";
    card.appendChild(image);
  }
  const body = document.createElement("div");
  body.className = "remilia-wiki-preview__body";
  const title = document.createElement("h2");
  title.className = "remilia-wiki-preview__title";
  title.textContent = data.title;
  body.appendChild(title);
  const extract = document.createElement("p");
  extract.className = "remilia-wiki-preview__extract";
  extract.textContent = data.extract;
  body.appendChild(extract);
  const footer = document.createElement("a");
  footer.className = "remilia-wiki-preview__footer";
  footer.href = data.url;
  footer.target = "_blank";
  footer.rel = "noopener noreferrer";
  footer.textContent = "Read on Remilia Wiki";
  footer.addEventListener("click", (event) => {
    if (!sidebarOpener || shouldUseNativeLink(event)) return;
    event.preventDefault();
    event.stopPropagation();
    void Promise.resolve(sidebarOpener(data.url)).then((opened) => {
      if (opened) hidePreview();
      else window.open(data.url, "_blank", "noopener,noreferrer");
    });
  });
  body.appendChild(footer);
  card.addEventListener("mouseleave", hidePreview);
  card.appendChild(body);
  return card;
}
function shouldUseNativeLink(event) {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
function positionPreview(card, link) {
  const rect = link.getBoundingClientRect();
  const margin = 10;
  const cardRect = card.getBoundingClientRect();
  const below = rect.bottom + margin + cardRect.height <= window.innerHeight;
  let top = below ? rect.bottom + margin : rect.top - margin - cardRect.height;
  let left = rect.left;
  top = Math.max(margin, Math.min(top, window.innerHeight - cardRect.height - margin));
  left = Math.max(margin, Math.min(left, window.innerWidth - cardRect.width - margin));
  card.style.top = `${Math.round(top)}px`;
  card.style.left = `${Math.round(left)}px`;
}
function cleanExtract(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}
function extractFragment(value) {
  try {
    return new URL(value).hash.slice(1) || null;
  } catch {
    return null;
  }
}
function htmlToText(html) {
  const element = document.createElement("div");
  element.innerHTML = html;
  for (const removable of Array.from(element.querySelectorAll("style, script, sup.reference, .mw-editsection"))) {
    removable.remove();
  }
  return cleanExtract(element.textContent || "").slice(0, 520);
}
function isDarkTheme() {
  const bodyColor = getComputedStyle(document.body).backgroundColor;
  const match = bodyColor.match(/\d+/g)?.map(Number);
  if (!match || match.length < 3) return window.matchMedia("(prefers-color-scheme: dark)").matches;
  const [r, g, b] = match;
  return (r * 299 + g * 587 + b * 114) / 1e3 < 128;
}

// src/features/wiki/settings.ts
var SETTINGS_KEY = "remiliaWikiHyperlink.settings";
var DEFAULT_SETTINGS = {
  enabled: true,
  previewsEnabled: true,
  debugMode: false,
  grokWorkflowMode: "one-shot",
  maxLinksPerPostEnabled: false,
  maxLinksPerPost: 4,
  maxLowConfidenceLinksPerPost: 1,
  linkColor: "#ff4fbf"
};
async function loadSettings() {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  return normalizeSettings(asPartialSettings(stored[SETTINGS_KEY]));
}
function observeSettings(callback) {
  const listener = (changes, area) => {
    if (area !== "local" || !changes[SETTINGS_KEY]) return;
    callback(normalizeSettings(asPartialSettings(changes[SETTINGS_KEY].newValue)));
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
function asPartialSettings(value) {
  return value && typeof value === "object" ? value : void 0;
}
function normalizeSettings(value) {
  const maxLinks = Number(value?.maxLinksPerPost);
  const maxLowConfidenceLinks = Number(value?.maxLowConfidenceLinksPerPost);
  const linkColor = typeof value?.linkColor === "string" && /^#[0-9a-f]{6}$/i.test(value.linkColor) ? value.linkColor : DEFAULT_SETTINGS.linkColor;
  return {
    enabled: value?.enabled ?? DEFAULT_SETTINGS.enabled,
    previewsEnabled: value?.previewsEnabled ?? DEFAULT_SETTINGS.previewsEnabled,
    debugMode: value?.debugMode ?? DEFAULT_SETTINGS.debugMode,
    grokWorkflowMode: value?.grokWorkflowMode === "socratic" ? "socratic" : DEFAULT_SETTINGS.grokWorkflowMode,
    maxLinksPerPostEnabled: value?.maxLinksPerPostEnabled ?? DEFAULT_SETTINGS.maxLinksPerPostEnabled,
    maxLinksPerPost: Number.isFinite(maxLinks) ? Math.min(12, Math.max(1, Math.round(maxLinks))) : DEFAULT_SETTINGS.maxLinksPerPost,
    maxLowConfidenceLinksPerPost: Number.isFinite(maxLowConfidenceLinks) ? Math.min(12, Math.max(0, Math.round(maxLowConfidenceLinks))) : DEFAULT_SETTINGS.maxLowConfidenceLinksPerPost,
    linkColor
  };
}

// src/features/wiki/styles.ts
var STYLE_ID = "remilia-wiki-hyperlink-style";
function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .remilia-wiki-link {
      border: 0;
      color: var(--remilia-wiki-link-color, #ff4fbf);
      font: inherit;
      letter-spacing: inherit;
      line-height: inherit;
      padding: 0;
      text-decoration: underline;
      text-decoration-thickness: from-font;
      text-decoration-style: dotted;
      text-underline-offset: 0.18em;
      cursor: pointer;
    }

    .remilia-wiki-link:hover,
    .remilia-wiki-link:focus {
      text-decoration-style: solid;
    }

    html[data-remilia-wiki-debug="true"] .remilia-wiki-link {
      outline: 1px dashed var(--remilia-wiki-link-color, #ff4fbf);
      outline-offset: 2px;
    }

    html[data-remilia-wiki-debug="true"] .remilia-wiki-link::after {
      content: " [" attr(data-wiki-source) ":" attr(data-wiki-confidence) "]";
      font-size: 0.72em;
      opacity: 0.75;
    }

    .remilia-wiki-preview {
      position: fixed;
      z-index: 2147483647;
      width: min(340px, calc(100vw - 24px));
      max-height: min(360px, calc(100vh - 24px));
      overflow: hidden;
      border: 1px solid rgba(83, 100, 113, 0.35);
      border-radius: 8px;
      box-shadow: 0 12px 34px rgba(0, 0, 0, 0.25);
      background: rgb(255, 255, 255);
      color: rgb(15, 20, 25);
      font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 1.35;
    }

    .remilia-wiki-preview[data-theme="dark"] {
      border-color: rgba(139, 152, 165, 0.35);
      background: rgb(22, 24, 28);
      color: rgb(231, 233, 234);
      box-shadow: 0 12px 34px rgba(0, 0, 0, 0.55);
    }

    .remilia-wiki-preview__image {
      display: block;
      width: 100%;
      max-height: 150px;
      object-fit: cover;
      background: rgba(83, 100, 113, 0.16);
    }

    .remilia-wiki-preview__body {
      padding: 12px;
    }

    .remilia-wiki-preview__title {
      margin: 0 0 6px;
      font-size: 15px;
      font-weight: 700;
      line-height: 1.25;
    }

    .remilia-wiki-preview__extract {
      display: -webkit-box;
      margin: 0;
      overflow: hidden;
      color: inherit;
      opacity: 0.9;
      -webkit-line-clamp: 5;
      -webkit-box-orient: vertical;
    }

    .remilia-wiki-preview__footer {
      display: block;
      margin-top: 9px;
      color: var(--remilia-wiki-link-color, #ff4fbf);
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
    }
  `;
  document.documentElement.appendChild(style);
}

// src/shared/extensionRuntime.ts
var invalidated = false;
function hasExtensionRuntime() {
  return !invalidated && typeof globalThis.chrome?.runtime?.id === "string" && globalThis.chrome.runtime.id.length > 0;
}
function markExtensionInvalidated(error) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  if (/extension context invalidated|context invalidated|extension context/i.test(message)) {
    invalidated = true;
    return true;
  }
  return false;
}
async function safeLocalGet(input) {
  if (!hasExtensionRuntime()) return null;
  try {
    if (typeof input === "string") {
      return await chrome.storage.local.get([input]);
    }
    return await chrome.storage.local.get(input);
  } catch (error) {
    if (!markExtensionInvalidated(error)) throw error;
    return null;
  }
}
async function safeLocalSet(values) {
  if (!hasExtensionRuntime()) return false;
  try {
    await chrome.storage.local.set(values);
    return true;
  } catch (error) {
    if (!markExtensionInvalidated(error)) throw error;
    return false;
  }
}

// src/shared/performanceDiagnostics.ts
var FLUSH_DELAY_MS = 1500;
var metrics = /* @__PURE__ */ new Map();
var flushTimer = null;
function recordFeatureTiming(featureId, operation, startedAt) {
  const elapsed = Math.round((performance.now() - startedAt) * 10) / 10;
  const key = `${featureId}.${operation}`;
  const current = metrics.get(key) || { count: 0, totalMs: 0, maxMs: 0, lastMs: 0, updatedAt: 0 };
  current.count += 1;
  current.totalMs = Math.round((current.totalMs + elapsed) * 10) / 10;
  current.maxMs = Math.max(current.maxMs, elapsed);
  current.lastMs = elapsed;
  current.updatedAt = Date.now();
  metrics.set(key, current);
  scheduleFlush();
}
function scheduleFlush() {
  if (flushTimer !== null) return;
  flushTimer = window.setTimeout(async () => {
    flushTimer = null;
    const stored = await safeLocalGet({ "milxdy.diagnostics.enabled": false });
    if (stored?.["milxdy.diagnostics.enabled"] !== true) return;
    const snapshot = {};
    for (const [key, metric] of metrics.entries()) {
      snapshot[key] = {
        ...metric,
        averageMs: metric.count > 0 ? Math.round(metric.totalMs / metric.count * 10) / 10 : 0
      };
    }
    await safeLocalSet({ "milxdy.diagnostics.featureTimings": snapshot });
  }, FLUSH_DELAY_MS);
}

// src/shared/runtimeScheduler.ts
var DEFAULT_IDLE_TIMEOUT_MS = 1500;
var DEFAULT_TIMEOUT_FALLBACK_MS = 16;
function createFallbackRuntimeScheduler(options = {}) {
  const idleTimeoutMs = normalizedDelay(options.idleTimeoutMs, DEFAULT_IDLE_TIMEOUT_MS);
  const timeoutFallbackMs = normalizedDelay(options.timeoutFallbackMs, DEFAULT_TIMEOUT_FALLBACK_MS);
  return {
    idle(callback, idleOptions) {
      const timeout = normalizedDelay(idleOptions?.timeout, idleTimeoutMs);
      if (typeof window.requestIdleCallback === "function") {
        const id2 = window.requestIdleCallback(callback, { timeout });
        return () => window.cancelIdleCallback?.(id2);
      }
      const id = window.setTimeout(callback, Math.min(timeout, timeoutFallbackMs));
      return () => window.clearTimeout(id);
    },
    timeout(callback, delayMs) {
      const id = window.setTimeout(callback, delayMs);
      return () => window.clearTimeout(id);
    }
  };
}
function normalizedDelay(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
}

// src/features/wiki/content.ts
var TWEET = 'article[data-testid="tweet"]';
var TWEET_TEXT = '[data-testid="tweetText"]';
var LINK_DATA_ATTR = "data-remilia-wiki-hyperlink";
var LINK_DATA_KEY = "remiliaWikiHyperlink";
var POST_READING_BUTTON = '[data-post-reading-button="true"]';
var ACTION_CONTROL_SELECTOR = "button, a, [role='button']";
var GROK_WIKI_CTA_ID = "remilia-wiki-grok-cta";
var WIKI_PRELOAD_TEMPLATE = "Template:New page preload";
var GROK_BUTTON_SELECTORS = [
  '[data-testid="GrokDrawer"]',
  '[data-testid="grok"]',
  '[aria-label*="Grok" i]',
  '[aria-label*="Grok actions" i]',
  '[aria-label*="Explain this post" i]',
  '[title*="Grok" i]',
  '[title*="Grok actions" i]',
  '[title*="Explain this post" i]'
].join(",");
var GROK_PROFILE_BUTTON_SELECTORS = [
  '[aria-label="Profile Summary" i]',
  '[title="Profile Summary" i]'
].join(",");
var GROK_OPEN_CONVERSATION_SELECTORS = [
  '[aria-label="Open conversation" i]',
  '[title="Open conversation" i]'
].join(",");
var WIKI_SIDEBAR_LAST_URL_KEY = "milxdy.wikiSidebar.lastUrl";
var WIKI_SIDEBAR_PENDING_URL_KEY = "__milxdyPendingWikiSidebarUrl";
var GROK_SEND_BUTTON_SELECTORS = [
  '[data-testid="sendButton"]',
  '[aria-label="Send" i]',
  '[aria-label="Send message" i]',
  '[aria-label="Submit" i]',
  '[title="Send" i]',
  '[title="Submit" i]'
].join(",");
var processed = /* @__PURE__ */ new WeakMap();
var pendingTweets = /* @__PURE__ */ new Map();
var lastContextMenuTarget = null;
var settings;
var matchWikiText = createMatcher();
var scanScheduled = false;
var statsFlushTimer = null;
var booted = false;
var runtimeScheduleScan = () => void 0;
var cancelPendingScan = null;
var runtimeScheduler = createFallbackRuntimeScheduler({ idleTimeoutMs: 16 });
var perfStats = {
  tweetsScanned: 0,
  linksCreated: 0,
  matchingMs: 0,
  skippedWholeTweet: 0,
  skippedLowConfidence: 0,
  skippedPerformanceMode: 0
};
var recordRuntimeDiagnostic = () => void 0;
var loadRuntimeAppById = () => Promise.resolve(null);
var lastScrollAt = 0;
var lastWikiModeDiagnosticSignature = "";
var cachedDocumentActionControls = [];
var cachedDocumentActionControlsAt = 0;
async function boot(context) {
  if (booted) return;
  booted = true;
  runtimeScheduleScan = context?.scheduleScan || runtimeScheduleScan;
  runtimeScheduler = context?.scheduler || runtimeScheduler;
  recordRuntimeDiagnostic = context?.recordDiagnostic || recordRuntimeDiagnostic;
  loadRuntimeAppById = context?.loadAppById || loadRuntimeAppById;
  const addDisposable = context?.addDisposable || (() => void 0);
  injectStyles();
  configurePreviewSidebarOpener(openWikiSidebarUrl);
  addDisposable(() => configurePreviewSidebarOpener(null));
  installPreviewDismissHandlers();
  settings = await loadSettings();
  await reloadLocalMatcher();
  applySettings(settings);
  addDisposable(observeSettings((next) => {
    settings = next;
    applySettings(next);
    processed = /* @__PURE__ */ new WeakMap();
    runtimeScheduleScan();
  }));
  const aliasListener = (changes, area) => {
    if (area !== "local") return;
    if (changes["remiliaWikiHyperlink.localAliases"] || changes["remiliaWikiHyperlink.denyTerms"]) {
      void reloadLocalMatcher().then(() => {
        processed = /* @__PURE__ */ new WeakMap();
        runtimeScheduleScan();
      });
    }
  };
  chrome.storage.onChanged.addListener(aliasListener);
  addDisposable(() => chrome.storage.onChanged.removeListener(aliasListener));
  const contextMenuListener = (event) => {
    lastContextMenuTarget = event.target instanceof HTMLElement ? event.target : null;
  };
  document.addEventListener("contextmenu", contextMenuListener, true);
  addDisposable(() => document.removeEventListener("contextmenu", contextMenuListener, true));
  const scrollListener = () => {
    lastScrollAt = performance.now();
  };
  document.addEventListener("scroll", scrollListener, { passive: true, capture: true });
  addDisposable(() => document.removeEventListener("scroll", scrollListener, true));
  const messageListener = (message) => {
    if (!isCreateWithGrokMessage(message)) return false;
    void createWikiEntryWithGrok(message.selectedText, message.sourceUrl, message.mode);
    return false;
  };
  chrome.runtime.onMessage.addListener(messageListener);
  addDisposable(() => chrome.runtime.onMessage.removeListener(messageListener));
  const processContainerListener = (event) => {
    if (!settings.enabled) return;
    const container = event.detail?.container;
    if (!(container instanceof HTMLElement) || !container.isConnected) return;
    const signature = container.textContent || "";
    if (!signature.trim()) return;
    const result = linkContainer(container, effectiveMaxLinksPerPost(), settings.maxLowConfidenceLinksPerPost, signature);
    perfStats.linksCreated += result.linked;
    if (result.linked > 0) scheduleStatsFlush();
  };
  document.addEventListener("remilia-wiki-hyperlink:process-container", processContainerListener);
  addDisposable(() => document.removeEventListener("remilia-wiki-hyperlink:process-container", processContainerListener));
  runtimeScheduleScan();
}
function onSurface(surface) {
  if (!settings?.enabled || surface.kind !== "tweet" && surface.kind !== "profile") return;
  pendingTweets.set(surface.element, surface.textContainers);
  schedulePendingScan();
}
function disable() {
  if (settings) settings = { ...settings, enabled: false };
  clearWikiLinks();
}
function dispose() {
  disable();
  cancelPendingScan?.();
  cancelPendingScan = null;
  pendingTweets.clear();
  if (statsFlushTimer !== null) {
    window.clearTimeout(statsFlushTimer);
    statsFlushTimer = null;
  }
  booted = false;
  loadRuntimeAppById = () => Promise.resolve(null);
  cachedDocumentActionControls = [];
  cachedDocumentActionControlsAt = 0;
}
function isCreateWithGrokMessage(value) {
  return Boolean(value) && typeof value === "object" && value.type === "remilia-wiki:createWithGrok";
}
async function createWikiEntryWithGrok(selectedText, sourceUrl, mode = "post-seed") {
  const context = buildTweetResearchContext(selectedText, sourceUrl);
  await openGrokFromTweet(mode);
  if (settings.grokWorkflowMode === "socratic") {
    void runSocraticGrokWorkflow(context, mode);
  } else {
    const prompt = buildGrokWikiPrompt(context, mode);
    window.setTimeout(() => {
      void copyText(prompt).then(() => seedGrokComposer(prompt)).catch(() => seedGrokComposer(prompt));
      showGrokWikiCta(context.topic);
    }, 900);
  }
}
function buildTweetResearchContext(selectedText, sourceUrl) {
  const tweet = findContextTweet();
  const tweetText = tweet ? extractTweetText(tweet) : "";
  const tweetUrl = tweet ? extractTweetUrl(tweet) : "";
  const author = tweet ? extractTweetAuthor(tweet) : "";
  const links = tweet ? extractReferenceLinks(tweet) : [];
  const topic = normalizePromptLine(selectedText || inferTopic(tweetText) || document.title.replace(/\/ X$/i, ""));
  const profileTopic = normalizePromptLine(selectedText || inferProfileTopic() || topic);
  return {
    topic: profileTopic || "this Remilia-related subject",
    tweetText,
    author,
    tweetUrl,
    sourceUrl: sourceUrl || tweetUrl || location.href,
    links
  };
}
function findContextTweet() {
  if (lastContextMenuTarget?.isConnected) {
    const tweet = lastContextMenuTarget.closest(TWEET);
    if (tweet) return tweet;
  }
  const selection = window.getSelection();
  const node = selection?.anchorNode;
  const element = node instanceof HTMLElement ? node : node?.parentElement;
  return element?.closest(TWEET) || document.querySelector(TWEET);
}
function extractTweetText(tweet) {
  return Array.from(tweet.querySelectorAll(TWEET_TEXT)).map((node) => normalizePromptLine(node.innerText || node.textContent || "")).filter(Boolean).join("\n\n").slice(0, 2400);
}
function extractTweetAuthor(tweet) {
  const userName = tweet.querySelector('[data-testid="User-Name"]');
  const text = normalizePromptLine(userName?.innerText || userName?.textContent || "");
  return text.split("\n").slice(0, 3).join(" / ");
}
function extractTweetUrl(tweet) {
  const statusLink = Array.from(tweet.querySelectorAll('a[href*="/status/"]')).find((link) => /\/status\/\d+/.test(link.href));
  return statusLink?.href || "";
}
function extractReferenceLinks(tweet) {
  const urls = Array.from(tweet.querySelectorAll("a[href]")).map((link) => link.href).filter((href) => href && !href.startsWith("javascript:")).filter((href) => {
    try {
      return !/\/(analytics|photo|likes|retweets|quotes)(\/|$)/.test(new URL(href, location.href).pathname);
    } catch {
      return false;
    }
  }).map((href) => {
    try {
      const url = new URL(href, location.href);
      if (url.hostname.endsWith("twitter.com")) url.hostname = "x.com";
      return url.toString();
    } catch {
      return href;
    }
  });
  return Array.from(new Set(urls)).slice(0, 12);
}
function inferTopic(tweetText) {
  const firstLine = tweetText.split(/\n+/).map((line) => line.trim()).find(Boolean) || "";
  return firstLine.replace(/^["'“”]+|["'“”]+$/g, "").replace(/https?:\/\/\S+/g, "").slice(0, 80).trim();
}
function inferProfileTopic() {
  const path = location.pathname.split("/").filter(Boolean);
  const handle = path[0] && !["home", "explore", "notifications", "messages", "i", "search"].includes(path[0]) ? `@${path[0]}` : "";
  const name = normalizePromptLine(document.querySelector('[data-testid="UserName"]')?.innerText || "");
  return name || handle;
}
function buildGrokWikiPrompt(context, mode) {
  const opening = mode === "generic" ? `Research a Remilia Wiki article candidate${context.topic ? ` about: ${context.topic}` : ""}. The post above is incidental context only; do not treat it as the central source unless it is directly useful.` : mode === "profile" ? `Research whether this X profile is notable enough for a Remilia Wiki article${context.topic ? ` about: ${context.topic}` : ""}. The profile page and posts are source leads, but do not assume notability before checking broader evidence.` : `Use the post above as the seed for a Remilia Wiki article candidate${context.topic ? ` about: ${context.topic}` : ""}.`;
  const researchFrame = mode === "generic" ? "This is a broader research quest. Use the topic as the anchor, then integrate X-native knowledge with wider reporting, blogs, official pages, archives, creator statements, project docs, contracts, repositories, marketplace pages, interviews, podcasts, and other public discourse." : mode === "profile" ? "This is a profile-notability research quest. Integrate X-native history with wider reporting, blogs, official pages, archives, creator statements, projects, interviews, podcasts, galleries, repositories, and public discourse." : "This is a jumping-off point for a wider research quest. Integrate X-native knowledge from the post and surrounding discourse with wider reporting, blogs, official pages, archives, creator statements, project docs, contracts, repositories, marketplace pages, interviews, podcasts, and other public discourse.";
  return [
    opening,
    "",
    researchFrame,
    "Reference wiki: https://wiki.remilia.org",
    "Do not assume I can run local tools. Do not repeat or summarize this instruction block.",
    "",
    "Research priorities:",
    "- Find the earliest relevant X posts, quote posts, replies, creator accounts, announcement posts, and later posts that clarify the subject.",
    "- Prefer older mentions when reconstructing origin, authorship, influence, or terminology; early mentions are usually more authoritative for history. For current events or live controversies, decide whether history, present context, or both are needed and label that choice clearly.",
    "- Find off-X sources where useful: official sites, archives, contracts, repositories, marketplace pages, interviews, podcasts, galleries, project docs, and existing Remilia Wiki pages.",
    mode === "profile" ? "- For profile articles, assess notability first: projects created, writings, art, technical work, public influence, documented relationship to Remilia-adjacent scenes, recurring mentions by others, and durable sources beyond self-description." : "",
    "- Use outside sourcing to ground X discourse in wider facts. Prefer primary sources for direct claims, but include credible reporting, blogs, documentation, and discourse when they add context or corroboration.",
    "- Strip tracking parameters from URLs. Never invent dates, URLs, quote text, citation fields, categories, or template parameters. Remove Grok citation artifacts such as [](grok_render_citation_card_json=...) from the MediaWiki draft; use plain source URLs inside citation templates instead.",
    "",
    "Use Remilia Wiki style:",
    "- Encyclopedic, subcultural, plain prose. Factual and culturally aware, but not promotional or academic.",
    "- First sentence should define the subject with bold title syntax if drafting: '''Subject''' is/was ...",
    "- Default new draft header: {{SHORTDESC:Brief one-line description}} then {{Article quality|unverified}}.",
    "- Use sentence-case headings. Common sections can include Background, Origin, Development, Usage, Reception, References, and External links, but only include sections supported by evidence.",
    "- Do not include a See also section unless there are 2-4 directly relevant existing Remilia Wiki pages that are not already linked prominently in the body. Omit See also for short drafts when it would be filler.",
    "- Link existing related pages on first mention only, such as [[Remilia Corporation]], [[Milady Maker]], [[Charlotte Fang]], [[Remilio Babies]], [[Bonkler]], [[RemiliaNET]], [[Network Spirituality]], [[Vibe Shift]], [[New Net Art]], [[$CULT]], or [[Beetle Wiki]] when relevant.",
    "- Use citation templates inside inline <ref>...</ref> tags immediately after the claim they support, after punctuation. MediaWiki renders these as superscript reference numbers. Do not only place sources in a bibliography or timeline.",
    "- Citation examples: <ref>{{Cite tweet|user=|number=|title=|date=}}</ref>, <ref>{{Cite post|url=|title=|author=|date=|access-date=}}</ref>, and <ref>{{Cite web|url=|title=|author=|date=|access-date=|website=}}</ref>. Use today's access date. Leave archive fields blank.",
    "- Use {{Reflist}} in References. Every factual claim that depends on a source should have a corresponding inline <ref> tag. Use 2-5 citations for a short draft, more only when the claims need it.",
    "- Do not add a Conclusion section, inflated significance claims, hype, rhetorical lists, direct address, Markdown links, or code fences.",
    "- Avoid AI-sounding phrases: pivotal role, serves as a testament, rich tapestry, groundbreaking, revolutionary, evolving landscape, underscores, highlights, notably, furthermore, multifaceted, nuanced.",
    "",
    "Return in this order:",
    "1. Candidate page title and one-sentence neutral definition.",
    "2. Commit summary line: one concise edit-summary sentence suitable for saving the wiki article, separate from the copy-paste draft.",
    "3. Dated timeline with exact source URLs.",
    "4. Key entities: people, handles, projects, aliases, tickers, contracts, websites.",
    "5. Related Remilia Wiki pages/internal links to check.",
    "6. Claims safe to include, claims needing attribution, and claims to avoid until sourced.",
    "7. A single copy-pasteable fenced code block labeled mediawiki containing a short article stub or section draft, with relevant Remilia Wiki internal hyperlinks. The block must contain valid MediaWiki only: no Markdown citation cards, no Grok render artifacts, no hidden JSON, no placeholder URLs.",
    "8. Open questions and missing-source leads.",
    "",
    "If the post above is too little context, ask 3-6 targeted questions before drafting."
  ].join("\n");
}
async function runSocraticGrokWorkflow(context, mode) {
  await delay(1200);
  activateOpenConversationButton();
  await waitForGrokIdle(45e3);
  const prompts = buildSocraticGrokPrompts(context, mode);
  for (const prompt of prompts) {
    await copyText(prompt).catch(() => void 0);
    const beforeText = document.body.innerText || "";
    await submitGrokPrompt(prompt);
    await waitForGrokResponseCycle(beforeText, 12e4);
  }
  showGrokWikiCta(context.topic);
}
function buildSocraticGrokPrompts(context, mode) {
  const subject = context.topic || "this Remilia-related subject";
  const contextFrame = mode === "profile" ? `The subject is the current X profile: ${subject}. First assess whether this person/profile is notable enough for a Remilia Wiki article.` : mode === "generic" ? `The subject is ${subject}. The current post is incidental context only; use it only if it helps.` : `Use the post above as the seed for ${subject}, but treat it as a starting point rather than the whole article.`;
  const sharedRules = [
    "Reference wiki: https://wiki.remilia.org",
    "This is a Wikitool-inspired Socratic research workflow translated for Grok. Do not mention local tools or commands.",
    "Prefer older mentions for origin, authorship, influence, terminology, and early reception. If the topic is a current event, decide whether history, present context, or both are needed and state why.",
    "Use outside sourcing to ground X discourse in wider facts: reporting, blogs, official pages, archives, creator statements, docs, contracts, repositories, marketplaces, interviews, podcasts, and public discourse.",
    "Never invent dates, URLs, quote text, categories, or citation details. Strip tracking parameters."
  ].join("\n");
  return [
    [
      `${contextFrame}`,
      "",
      sharedRules,
      "",
      "Stage 1 - Scout and classify.",
      "Return a concise research scout, not a draft:",
      "1. Candidate page title and alternate titles/aliases/handles.",
      "2. Article type: profile, concept, event, project, artwork, collection, token, website/tool, phrase/meme, scene/place, publication, or other.",
      "3. Short neutral definition.",
      "4. Why this may or may not belong on Remilia Wiki.",
      "5. Initial source leads and search queries, with emphasis on older authoritative mentions.",
      "6. Questions that must be answered before drafting."
    ].join("\n"),
    [
      `Continue the research for ${subject}.`,
      "",
      "Stage 2 - Source quest.",
      "Find source-backed facts and separate them from open leads:",
      "1. Earliest relevant X posts and older mentions, with exact URLs.",
      "2. Wider reporting, blogs, official pages, archives, docs, repositories, contracts, marketplaces, interviews, or podcasts.",
      "3. Key people/accounts/entities and their roles.",
      "4. Related Remilia Wiki pages to check, but do not invent pages.",
      "5. Claims safe to include, claims requiring attribution, and claims to avoid until sourced.",
      "Do not draft yet."
    ].join("\n"),
    [
      `Plan the Remilia Wiki article for ${subject}.`,
      "",
      "Stage 3 - Article plan.",
      "Create a draft plan before writing:",
      "1. Recommended page title.",
      "2. Scope: what belongs, what should be excluded, possible redirect/merge targets.",
      "3. Likely section headings in sentence case. Do not include See also unless there are 2-4 directly relevant existing pages not already linked in the body.",
      "4. Internal links to use on first mention only.",
      "5. Citation plan: which claims need inline <ref>...</ref> tags.",
      "6. A one-sentence commit/edit summary.",
      "Do not write the MediaWiki draft yet."
    ].join("\n"),
    [
      `Now draft the Remilia Wiki article for ${subject}.`,
      "",
      "Stage 4 - Clean draft.",
      "Return exactly:",
      "1. Commit summary line: one concise edit-summary sentence.",
      "2. A single copy-pasteable fenced code block labeled mediawiki.",
      "",
      "MediaWiki draft requirements:",
      "- Start with {{SHORTDESC:...}} and {{Article quality|unverified}}.",
      "- First sentence defines the subject with '''Subject''' bolded.",
      "- Use relevant Remilia Wiki internal links on first mention only.",
      "- Use inline <ref>{{Cite tweet|...}}</ref>, <ref>{{Cite post|...}}</ref>, or <ref>{{Cite web|...}}</ref> immediately after sourced claims, after punctuation, so MediaWiki renders superscript references.",
      "- Include == References == and {{Reflist}} if any refs are used.",
      "- Omit See also unless it is genuinely necessary and not filler.",
      "- No Markdown links inside article prose, no Grok render citation cards, no hidden JSON, no placeholder URLs, no code fences inside the mediawiki block."
    ].join("\n")
  ];
}
function showGrokWikiCta(topic) {
  document.getElementById(GROK_WIKI_CTA_ID)?.remove();
  const root = document.createElement("button");
  root.id = GROK_WIKI_CTA_ID;
  root.type = "button";
  root.setAttribute("aria-label", "Open a new Remilia Wiki page");
  root.innerHTML = "";
  Object.assign(root.style, {
    position: "fixed",
    top: "10px",
    left: "10px",
    right: "auto",
    zIndex: "2147483647",
    width: "330px",
    maxWidth: "calc(100vw - 24px)",
    minHeight: "74px",
    padding: "12px",
    border: "1px solid rgba(255, 79, 191, 0.72)",
    borderRadius: "8px",
    background: "linear-gradient(135deg, rgba(18, 18, 22, 0.98), rgba(45, 12, 35, 0.98))",
    color: "#fff",
    font: "600 13px/1.3 system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 12px 34px rgba(0, 0, 0, 0.42), 0 0 0 1px rgba(255, 255, 255, 0.06) inset",
    cursor: "pointer",
    textAlign: "left",
    userSelect: "none",
    touchAction: "none"
  });
  const logo = document.createElement("img");
  logo.alt = "";
  logo.src = chrome.runtime.getURL("icons/icon48.png");
  Object.assign(logo.style, {
    width: "42px",
    height: "42px",
    flex: "0 0 auto",
    borderRadius: "8px",
    background: "#ff4fbf",
    boxShadow: "0 0 18px rgba(255, 79, 191, 0.35)"
  });
  const copy = document.createElement("span");
  Object.assign(copy.style, {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    minWidth: "0"
  });
  const title = document.createElement("strong");
  title.textContent = "Remilia Wiki";
  Object.assign(title.style, {
    color: "#ff8fd7",
    fontSize: "13px",
    letterSpacing: "0"
  });
  const body = document.createElement("span");
  const pageTitle = titleFromTopic(topic);
  body.textContent = "Open new Wiki page:";
  Object.assign(body.style, {
    color: "rgba(255, 255, 255, 0.92)",
    fontSize: "13px"
  });
  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.value = pageTitle;
  titleInput.setAttribute("aria-label", "Remilia Wiki page title");
  titleInput.dataset.grokWikiTitleInput = "true";
  Object.assign(titleInput.style, {
    width: "100%",
    minWidth: "0",
    height: "28px",
    padding: "4px 7px",
    border: "1px solid rgba(255, 143, 215, 0.48)",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#fff",
    font: "600 13px/1.2 system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    outline: "none"
  });
  titleInput.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
  });
  titleInput.addEventListener("click", (event) => {
    event.stopPropagation();
  });
  titleInput.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      window.open(wikiNewPageUrl(titleInput.value), "_blank", "noopener,noreferrer");
    }
  });
  const hint = document.createElement("span");
  hint.textContent = "Use after vetting Grok's output.";
  Object.assign(hint.style, {
    color: "rgba(255, 178, 225, 0.72)",
    fontSize: "11px",
    fontWeight: "500"
  });
  copy.append(title, body, titleInput, hint);
  const close = document.createElement("span");
  close.textContent = "x";
  close.setAttribute("role", "button");
  close.setAttribute("aria-label", "Close Remilia Wiki prompt");
  close.dataset.grokWikiClose = "true";
  Object.assign(close.style, {
    position: "absolute",
    top: "6px",
    right: "8px",
    width: "22px",
    height: "22px",
    borderRadius: "999px",
    color: "rgba(255, 255, 255, 0.78)",
    font: "700 14px/22px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    textAlign: "center",
    cursor: "pointer"
  });
  close.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
  close.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    root.remove();
  });
  Object.assign(root.style, {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  });
  root.append(logo, copy, close);
  let dragStart = null;
  root.addEventListener("pointerdown", (event) => {
    if (event.target?.closest("[data-grok-wiki-close='true']")) return;
    if (event.button !== 0) return;
    const rect = root.getBoundingClientRect();
    dragStart = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      moved: false
    };
    root.setPointerCapture(event.pointerId);
  });
  root.addEventListener("pointermove", (event) => {
    if (!dragStart || dragStart.pointerId !== event.pointerId) return;
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) dragStart.moved = true;
    const nextLeft = Math.max(6, Math.min(window.innerWidth - dragStart.width - 6, dragStart.left + dx));
    const nextTop = Math.max(6, Math.min(window.innerHeight - dragStart.height - 6, dragStart.top + dy));
    root.style.left = `${nextLeft}px`;
    root.style.top = `${nextTop}px`;
    root.style.right = "auto";
  });
  root.addEventListener("pointerup", (event) => {
    if (!dragStart || dragStart.pointerId !== event.pointerId) return;
    const wasMoved = dragStart.moved;
    dragStart = null;
    root.releasePointerCapture(event.pointerId);
    snapGrokWikiCta(root);
    avoidBeetolOverlap(root);
    if (wasMoved) {
      root.dataset.dragged = "true";
      window.setTimeout(() => {
        delete root.dataset.dragged;
      }, 0);
    }
  });
  root.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (root.dataset.dragged === "true") return;
    if (event.target?.closest("[data-grok-wiki-title-input='true']")) return;
    window.open(wikiNewPageUrl(titleInput.value), "_blank", "noopener,noreferrer");
  });
  document.body.append(root);
  positionGrokWikiCta(root);
}
function snapGrokWikiCta(root) {
  const rect = root.getBoundingClientRect();
  const gap = 10;
  const distances = [
    { edge: "left", value: rect.left },
    { edge: "right", value: window.innerWidth - rect.right },
    { edge: "top", value: rect.top },
    { edge: "bottom", value: window.innerHeight - rect.bottom }
  ].sort((left, right) => left.value - right.value);
  root.style.transition = "left 120ms ease, top 120ms ease";
  window.setTimeout(() => {
    root.style.transition = "";
  }, 140);
  const edge = distances[0]?.edge;
  if (edge === "left") root.style.left = `${gap}px`;
  if (edge === "right") root.style.left = `${Math.max(gap, window.innerWidth - rect.width - gap)}px`;
  if (edge === "top") root.style.top = `${gap}px`;
  if (edge === "bottom") root.style.top = `${Math.max(gap, window.innerHeight - rect.height - gap)}px`;
}
function positionGrokWikiCta(root) {
  const gap = 10;
  const beetol = document.getElementById("beetol-hunter-root");
  const rootRect = root.getBoundingClientRect();
  if (!beetol) {
    root.style.left = `${gap}px`;
    root.style.top = `${gap}px`;
    return;
  }
  const beetolRect = beetol.getBoundingClientRect();
  const left = Math.max(gap, Math.min(window.innerWidth - rootRect.width - gap, beetolRect.left));
  const topAbove = beetolRect.top - rootRect.height - gap;
  const top = topAbove >= gap ? topAbove : gap;
  root.style.left = `${left}px`;
  root.style.top = `${top}px`;
  const nextRootRect = rectFromPosition(left, top, rootRect.width, rootRect.height);
  if (topAbove < gap || rectsOverlap(nextRootRect, beetolRect)) {
    const nextTop = Math.min(window.innerHeight - beetolRect.height - gap, nextRootRect.bottom + gap);
    beetol.style.top = `${Math.max(gap, nextTop)}px`;
    beetol.style.left = `${Math.max(gap, beetolRect.left)}px`;
    beetol.dataset.snapY = Math.max(gap, nextTop) > window.innerHeight / 2 ? "bottom" : "top";
    beetol.dataset.snapX = Math.max(gap, beetolRect.left) > window.innerWidth / 2 ? "right" : "left";
  }
}
function avoidBeetolOverlap(root) {
  const beetol = document.getElementById("beetol-hunter-root");
  if (!beetol) return;
  const rootRect = root.getBoundingClientRect();
  const beetolRect = beetol.getBoundingClientRect();
  if (!rectsOverlap(rootRect, beetolRect)) return;
  const gap = 10;
  const moveBelow = rootRect.bottom + gap;
  const moveAbove = rootRect.top - beetolRect.height - gap;
  const nextTop = moveBelow + beetolRect.height <= window.innerHeight - gap ? moveBelow : Math.max(gap, moveAbove);
  beetol.style.top = `${nextTop}px`;
}
function rectsOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
function rectFromPosition(left, top, width, height) {
  return new DOMRect(left, top, width, height);
}
function wikiNewPageUrl(topic) {
  const url = new URL("https://wiki.remilia.org/index.php");
  url.searchParams.set("title", titleFromTopic(topic));
  url.searchParams.set("action", "edit");
  url.searchParams.set("preload", WIKI_PRELOAD_TEMPLATE);
  return url.toString();
}
function titleFromTopic(topic) {
  const clean = topic.replace(/\s+/g, " ").trim();
  if (!clean) return "New Page";
  return clean.split(" ").map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : "").join(" ");
}
async function openGrokFromTweet(mode) {
  const tweet = findContextTweet();
  const button = mode === "profile" ? findGrokProfileSummaryButton() || findGrokButton(tweet) || findGrokButton(document.body) : findGrokButton(tweet) || findGrokButton(document.body);
  if (button) activateElement(button);
}
function findGrokProfileSummaryButton() {
  const direct = document.querySelector(GROK_PROFILE_BUTTON_SELECTORS);
  if (direct) return closestActionControl(direct) || direct;
  return documentActionControls().find((element) => /profile summary/i.test(element.getAttribute("aria-label") || element.getAttribute("title") || element.textContent || "")) || null;
}
function activateOpenConversationButton() {
  const direct = document.querySelector(GROK_OPEN_CONVERSATION_SELECTORS);
  const button = closestActionControl(direct) || documentActionControls().find((element) => /open conversation/i.test(element.getAttribute("aria-label") || element.getAttribute("title") || element.textContent || ""));
  if (button) activateElement(button);
}
function findGrokButton(root) {
  if (!root) return null;
  if (root instanceof HTMLElement) {
    const nearReadButton = findGrokButtonNearReadButton(root);
    if (nearReadButton) return nearReadButton;
  }
  const direct = root.querySelector(GROK_BUTTON_SELECTORS);
  if (direct) return closestActionControl(direct) || direct;
  return actionControls(root).find(isGrokControl) || null;
}
function findGrokButtonNearReadButton(root) {
  const readButton = root.querySelector(POST_READING_BUTTON);
  const parent = readButton?.parentElement;
  if (!parent) return null;
  const siblings = Array.from(parent.children).filter((element) => element instanceof HTMLElement);
  const readIndex = siblings.indexOf(readButton);
  const beforeReadButton = readIndex >= 0 ? siblings.slice(0, readIndex).reverse() : [];
  const afterReadButton = readIndex >= 0 ? siblings.slice(readIndex + 1) : [];
  for (const candidate of [...beforeReadButton, ...afterReadButton, ...siblings]) {
    const control = candidate.matches(ACTION_CONTROL_SELECTOR) ? candidate : candidate.querySelector(ACTION_CONTROL_SELECTOR);
    if (control && isGrokControl(control)) return control;
  }
  return null;
}
function closestActionControl(element) {
  return element?.closest(ACTION_CONTROL_SELECTOR) || null;
}
function actionControls(root) {
  if (root === document || root === document.body || root === document.documentElement) return documentActionControls();
  return Array.from(root.querySelectorAll(ACTION_CONTROL_SELECTOR));
}
function documentActionControls(maxAgeMs = 180) {
  const now = performance.now();
  if (cachedDocumentActionControls.length && now - cachedDocumentActionControlsAt < maxAgeMs) {
    const connected = cachedDocumentActionControls.filter((element) => element.isConnected);
    if (connected.length === cachedDocumentActionControls.length) return cachedDocumentActionControls;
    cachedDocumentActionControls = connected;
    return connected;
  }
  cachedDocumentActionControls = Array.from(document.querySelectorAll(ACTION_CONTROL_SELECTOR));
  cachedDocumentActionControlsAt = now;
  return cachedDocumentActionControls;
}
function isGrokControl(element) {
  const label = [
    element.getAttribute("aria-label"),
    element.getAttribute("title"),
    element.textContent
  ].filter(Boolean).join(" ");
  return /\bgrok\b|grok actions|explain this post/i.test(label);
}
function activateElement(element) {
  element.scrollIntoView({ block: "nearest", inline: "nearest" });
  element.focus();
  for (const type of ["pointerdown", "mousedown", "mouseup", "click"]) {
    element.dispatchEvent(new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      view: window
    }));
  }
}
async function seedGrokComposer(prompt) {
  const editable = findEditableComposer();
  if (!editable) return;
  editable.focus();
  if (editable instanceof HTMLTextAreaElement || editable instanceof HTMLInputElement) {
    editable.value = prompt;
    editable.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: prompt }));
    return;
  }
  document.execCommand("selectAll", false);
  document.execCommand("insertText", false, prompt);
}
async function submitGrokPrompt(prompt) {
  await seedGrokComposer(prompt);
  const sendButton = await waitForGrokSendButton(2500);
  if (sendButton) {
    activateElement(sendButton);
    return;
  }
  const editable = findEditableComposer();
  if (!editable) return;
  editable.focus();
  for (const type of ["keydown", "keypress", "keyup"]) {
    editable.dispatchEvent(new KeyboardEvent(type, {
      key: "Enter",
      code: "Enter",
      bubbles: true,
      cancelable: true,
      view: window
    }));
  }
}
async function waitForGrokSendButton(timeoutMs) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const button = findGrokSendButton();
    if (button) return button;
    await delay(120);
  }
  return null;
}
function findGrokSendButton() {
  const direct = document.querySelector(GROK_SEND_BUTTON_SELECTORS);
  const directButton = closestActionControl(direct) || direct;
  if (directButton && !isDisabledControl(directButton) && !isVoiceModeControl(directButton)) return directButton;
  return documentActionControls().find((element) => {
    if (isDisabledControl(element)) return false;
    if (isVoiceModeControl(element)) return false;
    const label = [
      element.getAttribute("aria-label"),
      element.getAttribute("title"),
      element.textContent
    ].filter(Boolean).join(" ");
    return /^(send|send message|submit)$/i.test(label.trim());
  }) || null;
}
function isDisabledControl(element) {
  return element.hasAttribute("disabled") || element.getAttribute("aria-disabled") === "true" || element.closest("[disabled], [aria-disabled='true']") !== null;
}
function isVoiceModeControl(element) {
  const label = [
    element.getAttribute("aria-label"),
    element.getAttribute("title"),
    element.textContent
  ].filter(Boolean).join(" ");
  return /voice mode|voice note|audio/i.test(label);
}
async function waitForGrokResponseCycle(beforeText, timeoutMs) {
  const startedAt = Date.now();
  let sawResponseStart = false;
  while (Date.now() - startedAt < Math.min(18e3, timeoutMs)) {
    await delay(450);
    const currentText = document.body.innerText || "";
    const busy = isGrokBusy();
    if (busy || currentText.length > beforeText.length + 20 || currentText !== beforeText) {
      sawResponseStart = true;
      break;
    }
  }
  if (!sawResponseStart) return;
  await waitForGrokIdle(Math.max(1e3, timeoutMs - (Date.now() - startedAt)));
}
async function waitForGrokIdle(timeoutMs) {
  const startedAt = Date.now();
  let lastText = "";
  let stableSince = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    await delay(900);
    const text = normalizePromptLine(document.body.innerText || "");
    const busy = isGrokBusy();
    if (text !== lastText) {
      lastText = text;
      stableSince = Date.now();
      continue;
    }
    if (!busy && Date.now() - stableSince > 2800 && findEditableComposer()) return;
  }
}
function isGrokBusy() {
  return Boolean(document.querySelector(
    '[aria-label*="Stop" i], [aria-label*="Generating" i], [aria-label*="Cancel" i], [data-testid*="stop" i]'
  ));
}
function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
function findEditableComposer() {
  const active = document.activeElement;
  if (active instanceof HTMLElement && isEditable(active)) return active;
  return document.querySelector('textarea, input[type="text"], [contenteditable="true"], [role="textbox"]');
}
function isEditable(element) {
  return element instanceof HTMLTextAreaElement || element instanceof HTMLInputElement || element.isContentEditable || element.getAttribute("role") === "textbox";
}
async function copyText(value) {
  await navigator.clipboard.writeText(value).catch(() => {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  });
}
function normalizePromptLine(value) {
  return value.replace(/\s+/g, " ").trim();
}
async function reloadLocalMatcher() {
  const [aliases, denyTerms] = await Promise.all([loadLocalAliases(), loadDenyTerms()]);
  matchWikiText = createMatcher(localAliasesToEntries(aliases), denyTerms);
}
function applySettings(next) {
  document.documentElement.style.setProperty("--remilia-wiki-link-color", next.linkColor);
  document.documentElement.dataset.remiliaWikiDebug = next.debugMode ? "true" : "false";
}
function schedulePendingScan() {
  if (scanScheduled || cancelPendingScan) return;
  scanScheduled = true;
  const mode = currentPerformanceMode();
  const settleDelay = wikiScrollSettleDelayMs(mode);
  cancelPendingScan = runtimeScheduler.idle(() => {
    cancelPendingScan = null;
    scanScheduled = false;
    if (shouldWaitForScrollSettle(mode)) {
      const delay2 = Math.max(50, wikiScrollSettleDelayMs(mode) - (performance.now() - lastScrollAt));
      cancelPendingScan = runtimeScheduler.timeout(() => {
        cancelPendingScan = null;
        schedulePendingScan();
      }, delay2);
      return;
    }
    processPendingTweets();
  }, { timeout: Math.max(700, settleDelay) });
}
function processPendingTweets() {
  if (!settings.enabled) return;
  const mode = currentPerformanceMode();
  const policy = wikiPerformancePolicy(mode);
  recordWikiModeDiagnostic(mode, policy);
  const tweets = Array.from(pendingTweets.entries()).slice(0, policy.batchSize);
  for (const [tweet] of tweets) pendingTweets.delete(tweet);
  for (const [tweet, textContainers] of tweets) {
    if (!tweet.isConnected) continue;
    if (!tweetWithinLinkingBudget(tweet, policy)) {
      perfStats.skippedPerformanceMode += 1;
      continue;
    }
    const startedAt = performance.now();
    perfStats.tweetsScanned += 1;
    processTweet(tweet, textContainers, policy);
    recordFeatureTiming("wiki", "processTweet", startedAt);
  }
  scheduleStatsFlush();
  if (pendingTweets.size > 0) schedulePendingScan();
}
function processTweet(tweet, surfaceTextContainers, policy = wikiPerformancePolicy(currentPerformanceMode())) {
  const textContainers = surfaceTextContainers?.length ? surfaceTextContainers : Array.from(tweet.querySelectorAll(TWEET_TEXT));
  let remaining = Math.min(effectiveMaxLinksPerPost(), policy.maxLinksPerPost);
  let remainingLowConfidence = Math.min(settings.maxLowConfidenceLinksPerPost, policy.maxLowConfidenceLinksPerPost);
  for (const container of textContainers) {
    if (remaining <= 0) break;
    if (container.closest(`[${LINK_DATA_ATTR}]`)) continue;
    const signature = container.textContent || "";
    if (!signature.trim() || processed.get(container) === signature) continue;
    if (signature.length > policy.maxTextChars) {
      perfStats.skippedPerformanceMode += 1;
      processed.set(container, signature);
      continue;
    }
    const result = linkContainer(container, remaining, remainingLowConfidence, signature);
    processed.set(container, signature);
    remaining -= result.linked;
    remainingLowConfidence -= result.lowConfidenceLinked;
    perfStats.linksCreated += result.linked;
  }
}
function clearWikiLinks() {
  for (const link of Array.from(document.querySelectorAll(`[${LINK_DATA_ATTR}]`))) {
    const text = document.createTextNode(link.textContent || "");
    link.replaceWith(text);
  }
  processed = /* @__PURE__ */ new WeakMap();
}
function effectiveMaxLinksPerPost() {
  return settings.maxLinksPerPostEnabled ? settings.maxLinksPerPost : Number.POSITIVE_INFINITY;
}
function currentPerformanceMode() {
  const mode = document.documentElement.dataset.milxdyPerformanceMode;
  return mode === "fast" || mode === "full" || mode === "developer" ? mode : "balanced";
}
function wikiPerformancePolicy(mode) {
  if (mode === "fast") {
    return { batchSize: 2, maxLinksPerPost: 1, maxLowConfidenceLinksPerPost: 0, maxTextChars: 360, viewportMarginPx: 220 };
  }
  if (mode === "balanced") {
    return { batchSize: 4, maxLinksPerPost: 2, maxLowConfidenceLinksPerPost: 1, maxTextChars: 900, viewportMarginPx: 800 };
  }
  if (mode === "developer") {
    return { batchSize: 12, maxLinksPerPost: Number.POSITIVE_INFINITY, maxLowConfidenceLinksPerPost: Number.POSITIVE_INFINITY, maxTextChars: Number.POSITIVE_INFINITY, viewportMarginPx: 2200 };
  }
  return { batchSize: 8, maxLinksPerPost: Number.POSITIVE_INFINITY, maxLowConfidenceLinksPerPost: Number.POSITIVE_INFINITY, maxTextChars: 1800, viewportMarginPx: 1800 };
}
function wikiScrollSettleDelayMs(mode) {
  if (mode === "fast") return 550;
  if (mode === "balanced") return 260;
  return 0;
}
function shouldWaitForScrollSettle(mode) {
  const delay2 = wikiScrollSettleDelayMs(mode);
  return delay2 > 0 && performance.now() - lastScrollAt < delay2;
}
function tweetWithinLinkingBudget(tweet, policy) {
  const rect = tweet.getBoundingClientRect();
  return rect.bottom >= -policy.viewportMarginPx && rect.top <= window.innerHeight + policy.viewportMarginPx;
}
function recordWikiModeDiagnostic(mode, policy) {
  const signature = `${mode}:${policy.batchSize}:${policy.maxLinksPerPost}:${policy.maxTextChars}`;
  if (signature === lastWikiModeDiagnosticSignature) return;
  lastWikiModeDiagnosticSignature = signature;
  recordRuntimeDiagnostic("performancePolicy", {
    mode,
    batchSize: policy.batchSize,
    maxLinksPerPost: Number.isFinite(policy.maxLinksPerPost) ? policy.maxLinksPerPost : "unbounded",
    maxLowConfidenceLinksPerPost: Number.isFinite(policy.maxLowConfidenceLinksPerPost) ? policy.maxLowConfidenceLinksPerPost : "unbounded",
    maxTextChars: Number.isFinite(policy.maxTextChars) ? policy.maxTextChars : "unbounded",
    viewportMarginPx: policy.viewportMarginPx,
    updatedAt: Date.now()
  });
}
function linkContainer(container, maxLinks, maxLowConfidenceLinks, containerText) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || !node.textContent?.trim()) return NodeFilter.FILTER_REJECT;
      if (parent.closest("a, button, [role='button'], [contenteditable='true'], .remilia-wiki-link")) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  let linked = 0;
  let lowConfidenceLinked = 0;
  const linkedTitles = /* @__PURE__ */ new Set();
  for (const node of textNodes) {
    if (linked >= maxLinks) break;
    const text = node.textContent || "";
    const startedAt = performance.now();
    const candidates = matchWikiText(text, maxLinks - linked);
    perfStats.matchingMs += performance.now() - startedAt;
    const matches = candidates.filter((match) => !linkedTitles.has(match.title)).filter((match) => {
      const keep = !isWholeTweetMatch(containerText, match.text);
      if (!keep) perfStats.skippedWholeTweet += 1;
      return keep;
    }).filter((match) => {
      if (!isLowConfidence(match)) return true;
      const keep = lowConfidenceLinked < maxLowConfidenceLinks;
      if (!keep) perfStats.skippedLowConfidence += 1;
      return keep;
    });
    if (matches.length === 0) continue;
    replaceTextNode(node, matches);
    for (const match of matches) linkedTitles.add(match.title);
    linked += matches.length;
    lowConfidenceLinked += matches.filter(isLowConfidence).length;
  }
  return { linked, lowConfidenceLinked };
}
function scheduleStatsFlush() {
  if (statsFlushTimer !== null) return;
  statsFlushTimer = window.setTimeout(() => {
    statsFlushTimer = null;
    void savePerformanceStats({ ...perfStats, matchingMs: Math.round(perfStats.matchingMs), updatedAt: Date.now() });
  }, 1500);
}
function isLowConfidence(match) {
  return (match.confidence ?? 100) < 70 || (match.priority ?? 0) < 0;
}
function isWholeTweetMatch(containerText, matchText) {
  return normalizeStandaloneText(containerText) === normalizeStandaloneText(matchText);
}
function normalizeStandaloneText(value) {
  return value.replace(/\s+/g, " ").replace(/[.,!?;:]+$/g, "").trim().toLowerCase();
}
function replaceTextNode(node, matches) {
  const fragment = document.createDocumentFragment();
  const text = node.textContent || "";
  let cursor = 0;
  for (const match of matches) {
    if (match.start > cursor) fragment.appendChild(document.createTextNode(text.slice(cursor, match.start)));
    fragment.appendChild(createWikiLink(match));
    cursor = match.end;
  }
  if (cursor < text.length) fragment.appendChild(document.createTextNode(text.slice(cursor)));
  node.replaceWith(fragment);
}
function createWikiLink(match) {
  const link = document.createElement("a");
  link.className = "remilia-wiki-link";
  link.dataset[LINK_DATA_KEY] = "true";
  link.dataset.wikiTitle = match.title;
  link.dataset.wikiConfidence = String(match.confidence ?? 100);
  link.dataset.wikiLabel = match.label;
  link.dataset.wikiSource = match.source || (match.pattern ? "pattern" : "generated");
  link.href = match.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = match.text;
  link.title = settings.debugMode ? `${match.title} | ${link.dataset.wikiSource} | label: ${match.label} | confidence: ${match.confidence ?? 100}` : match.title;
  link.addEventListener("click", (event) => {
    event.stopPropagation();
    if (shouldUseNativeLink2(event)) return;
    event.preventDefault();
    void openWikiSidebarUrl(link.href).then((opened) => {
      if (!opened) window.open(link.href, "_blank", "noopener,noreferrer");
    });
  });
  attachPreviewHandlers(link, () => settings);
  return link;
}
async function openWikiSidebarUrl(url) {
  try {
    window[WIKI_SIDEBAR_PENDING_URL_KEY] = url;
    await chrome.storage.local.set({ [WIKI_SIDEBAR_LAST_URL_KEY]: url }).catch(() => void 0);
    document.dispatchEvent(new CustomEvent("milxdy:wiki-sidebar-open", { detail: { url } }));
    const loaded = await loadRuntimeAppById("wikiSidebar", "wikiLink");
    if (await openWithWikiSidebarModule(loaded, url)) return true;
    const directModule = await import(chrome.runtime.getURL("features/wikiSidebar.js"));
    if (await openWithWikiSidebarModule(directModule, url)) return true;
    return false;
  } catch {
    return false;
  }
}
async function openWithWikiSidebarModule(module, url) {
  const sidebar = module;
  if (typeof sidebar?.openWikiUrl !== "function") return false;
  await Promise.resolve(sidebar.boot?.());
  await Promise.resolve(sidebar.openWikiUrl(url));
  return true;
}
function shouldUseNativeLink2(event) {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
export {
  boot,
  disable,
  dispose,
  onSurface
};
