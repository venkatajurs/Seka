import { AIProvider } from './aiProvider.js';

/**
 * Keyword-based deterministic matcher to identify wellbeing content.
 */
function analyzeWellbeingContent(userTexts) {
  const combined = userTexts.join(' ').toLowerCase();

  const sleepRegex = /\b(sleep|slept|sleeping|insomnia|rest|rested|awake|woke|night|proper sleep|five hours|four hours|hours)\b/;
  const energyRegex = /\b(energy|tired|exhausted|fatigue|drained|sluggish|active|chaala tired|lethargic|energetic|burnout|low)\b/;
  const mealsRegex = /\b(eat|ate|eating|meal|meals|breakfast|lunch|dinner|food|appetite|hungry|skipped|skipping|rice|dal|snack)\b/;
  const moodRegex = /\b(mood|stress|stressed|anxious|anxiety|calm|calmer|overwhelmed|peaceful|irritated|sad|happy|depressed|okay|fine|content)\b/;
  const discomfortRegex = /\b(cramp|cramps|pain|ache|headache|migraine|bloat|bloated|bloating|backache|nausea|discomfort|period pain)\b/;

  const hasSleep = sleepRegex.test(combined);
  const hasEnergy = energyRegex.test(combined);
  const hasMeals = mealsRegex.test(combined);
  const hasMood = moodRegex.test(combined);
  const hasDiscomfort = discomfortRegex.test(combined);

  const isMeaningful = hasSleep || hasEnergy || hasMeals || hasMood || hasDiscomfort;

  return {
    isMeaningful,
    hasSleep,
    hasEnergy,
    hasMeals,
    hasMood,
    hasDiscomfort,
    combined,
  };
}

/**
 * Deterministic Mock AI Provider
 */
export class MockAIProvider extends AIProvider {
  get id() {
    return 'mock';
  }

  get name() {
    return 'Deterministic Mock Provider';
  }

  async generateResponse({ messages, canAskFollowUp }) {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    const userText = lastUserMsg ? lastUserMsg.content : '';
    const userTextLower = userText.toLowerCase();

    // 1. Exact Match for Demonstration Script Message 1:
    // "I didn't sleep well last night. I think I slept only five hours, and I've been feeling tired since morning."
    if (userTextLower.includes('five hours') || (userTextLower.includes("didn't sleep well") && userTextLower.includes('tired'))) {
      if (canAskFollowUp) {
        return {
          reply: "That sounds like a tiring start to the day. Has your energy been low for the past few days too?",
          isFollowUp: true,
        };
      }
    }

    // 2. Exact Match for Demonstration Script Message 2:
    // "Yes, actually. I've also been skipping breakfast recently because my mornings are quite hectic."
    if (userTextLower.includes('skipping breakfast') || (userTextLower.includes('breakfast') && userTextLower.includes('hectic'))) {
      return {
        reply: "Sounds like your mornings have been a little rushed lately. Thanks for sharing that with me.",
        isFollowUp: false,
      };
    }

    // 3. Exact Match for Demonstration Script Message 3:
    // "I've also felt a little bloated today, but otherwise my mood is okay."
    if (userTextLower.includes('bloated') && userTextLower.includes('mood')) {
      return {
        reply: "Thanks for checking in with me today. Take things one step at a time.",
        isFollowUp: false,
      };
    }

    // --- General Deterministic Flow ---
    // If follow-up question ceiling reached, provide warm acknowledgement without asking any questions
    if (!canAskFollowUp) {
      let ack = "Thank you for sharing that with me. I've noted down your experience.";
      if (userTextLower.includes('skip') || userTextLower.includes('rice') || userTextLower.includes('food') || userTextLower.includes('dal') || userTextLower.includes('breakfast')) {
        ack = "Sounds like your mornings have been a little rushed lately. Thanks for sharing that with me.";
      } else if (userTextLower.includes('bloat') || userTextLower.includes('cramp') || userTextLower.includes('mood')) {
        ack = "Thanks for checking in with me today. Take things one step at a time.";
      } else if (userTextLower.includes('stress') || userTextLower.includes('tired')) {
        ack = "I hear you, please take it gentle for the rest of the day. Whenever you're ready, tap Finish check-in to review your wellbeing notes.";
      } else {
        ack = "Thank you for sharing that with me. Whenever you're ready, tap Finish check-in to review your wellbeing notes.";
      }
      return {
        reply: ack,
        isFollowUp: false,
      };
    }

    // Contextual evaluation for initial turn
    const analysis = analyzeWellbeingContent([userText]);
    let reply = '';
    let isFollowUp = false;

    if (analysis.hasSleep || analysis.hasEnergy) {
      reply = "That sounds like a tiring start to the day. Has your energy been low for the past few days too?";
      isFollowUp = true;
    } else if (analysis.hasMeals) {
      reply = "Thank you for sharing that. How did you sleep last night?";
      isFollowUp = true;
    } else if (analysis.hasMood) {
      reply = "I hear you, our emotional space impacts everything. Have you been able to get adequate rest?";
      isFollowUp = true;
    } else if (analysis.hasDiscomfort) {
      reply = "I'm sorry you're experiencing discomfort. Did you manage to rest and have some food today?";
      isFollowUp = true;
    } else {
      reply = "I'm here for you. Take a minute — how are your sleep, meals, or energy levels feeling today?";
      isFollowUp = true;
    }

    return {
      reply,
      isFollowUp,
    };
  }

  async extractRecap(messages) {
    const userMessages = messages.filter(m => m.role === 'user');
    const userTexts = userMessages.map(m => m.content);
    const analysis = analyzeWellbeingContent(userTexts);

    if (!analysis.isMeaningful) {
      return { isMeaningful: false, summary: '', fields: null };
    }

    const { combined, hasSleep, hasEnergy, hasMeals, hasMood, hasDiscomfort } = analysis;

    // 1. Sleep
    let sleepValue = "Not mentioned.";
    let sleepStatus = "not_mentioned";
    if (hasSleep) {
      sleepStatus = "mentioned";
      if (combined.includes('five hours')) {
        sleepValue = "Approximately five hours, poor sleep.";
      } else if (combined.includes('four hours')) {
        sleepValue = "Slept four hours.";
      } else if (combined.includes('chaala tired') || combined.includes('proper sleep kuda ledu') || combined.includes("didn't sleep") || combined.includes("poor sleep")) {
        sleepValue = "Didn't sleep well last night.";
      } else if (combined.includes('early') || combined.includes('slept earlier')) {
        sleepValue = "Slept earlier than usual.";
      } else {
        sleepValue = "Reported restless or disturbed sleep.";
      }
    }

    // 2. Energy
    let energyValue = "Not mentioned.";
    let energyStatus = "not_mentioned";
    if (hasEnergy) {
      energyStatus = "mentioned";
      if (combined.includes('tired since morning')) {
        energyValue = "Feeling tired since morning.";
      } else if (combined.includes('exhausted')) {
        energyValue = "Feeling exhausted.";
      } else if (combined.includes('chaala tired') || combined.includes('tired')) {
        energyValue = "Feeling tired.";
      } else if (combined.includes('energetic') || combined.includes('active')) {
        energyValue = "Feeling energetic.";
      } else {
        energyValue = "Reported low energy levels.";
      }
    }

    // 3. Meals
    let mealsValue = "Not mentioned.";
    let mealsStatus = "not_mentioned";
    if (hasMeals) {
      mealsStatus = "mentioned";
      if (combined.includes('skipping breakfast')) {
        mealsValue = "Skipping breakfast.";
      } else if (combined.includes('skipped breakfast') && (combined.includes('rice') || combined.includes('dal'))) {
        mealsValue = "Skipped breakfast; had rice and dal for lunch.";
      } else if (combined.includes('skipped') || combined.includes('skipping')) {
        mealsValue = "Reported skipping a meal recently.";
      } else {
        mealsValue = "Had regular meals today.";
      }
    }

    // 4. Mood
    let moodValue = "Not mentioned.";
    let moodStatus = "not_mentioned";
    if (hasMood) {
      moodStatus = "mentioned";
      if (combined.includes('okay') || combined.includes('mood is okay')) {
        moodValue = "Okay.";
      } else if (combined.includes('calm') || combined.includes('calmer')) {
        moodValue = "Felt calmer.";
      } else if (combined.includes('stress') || combined.includes('anxious') || combined.includes('overwhelmed')) {
        moodValue = "Felt stressed or overwhelmed.";
      } else {
        moodValue = "Reported shifting emotional state.";
      }
    }

    // 5. Discomfort
    let discomfortValue = "Not mentioned.";
    let discomfortStatus = "not_mentioned";
    if (hasDiscomfort) {
      discomfortStatus = "mentioned";
      if (combined.includes('bloated') || combined.includes('bloat')) {
        discomfortValue = "Bloating.";
      } else if (combined.includes('cramp') || combined.includes('cramps')) {
        discomfortValue = "Reported mild to moderate period cramps.";
      } else if (combined.includes('headache') || combined.includes('migraine')) {
        discomfortValue = "Reported headache.";
      } else {
        discomfortValue = "Reported physical discomfort.";
      }
    }

    const summaryParts = [];
    if (sleepStatus === 'mentioned') summaryParts.push(sleepValue.toLowerCase().replace(/\.$/, ''));
    if (energyStatus === 'mentioned') summaryParts.push(energyValue.toLowerCase().replace(/\.$/, ''));
    if (mealsStatus === 'mentioned') summaryParts.push(mealsValue.toLowerCase().replace(/\.$/, ''));
    if (moodStatus === 'mentioned') summaryParts.push(`mood: ${moodValue.toLowerCase().replace(/\.$/, '')}`);
    if (discomfortStatus === 'mentioned') summaryParts.push(discomfortValue.toLowerCase().replace(/\.$/, ''));

    const summary = summaryParts.length > 0
      ? summaryParts.map((p, idx) => idx === 0 ? p.charAt(0).toUpperCase() + p.slice(1) : p).join('; ') + '.'
      : "Shared everyday wellbeing reflections during the check-in.";

    return {
      isMeaningful: true,
      summary,
      fields: {
        sleep: { status: sleepStatus, value: sleepValue, isUserEdited: false },
        energy: { status: energyStatus, value: energyValue, isUserEdited: false },
        meals: { status: mealsStatus, value: mealsValue, isUserEdited: false },
        mood: { status: moodStatus, value: moodValue, isUserEdited: false },
        discomfort: { status: discomfortStatus, value: discomfortValue, isUserEdited: false },
      },
    };
  }
}
