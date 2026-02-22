import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GeneratedPlans, Participant, SupportTime, PlanMode, FocusArea, ActivitySlot, ShiftNote, ParticipantProfile } from "../types";

const apiKey = process.env.GEMINI_API_KEY || '';

const ai = new GoogleGenAI({ apiKey: apiKey });

// Schema for Basic Mode
const basicSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    plans: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          theme: { type: Type.STRING, enum: ['balanced', 'calm', 'active'] },
          schedule: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                activity: { type: Type.STRING },
                notes: { type: Type.STRING }
              },
              required: ['time', 'activity', 'notes']
            }
          }
        },
        required: ['id', 'title', 'description', 'schedule', 'theme']
      }
    }
  },
  required: ['plans']
};

// Schema for Professional Mode
const professionalSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    plans: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          theme: { type: Type.STRING, enum: ['balanced', 'calm', 'active'] },
          focusAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
          energyLevel: { type: Type.STRING, enum: ['Low', 'Balanced', 'High'] },
          goals: { type: Type.ARRAY, items: { type: Type.STRING } },
          riskManagement: { type: Type.ARRAY, items: { type: Type.STRING } },
          schedule: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                activity: { type: Type.STRING },
                notes: { type: Type.STRING }, // Short summary for basic view
                purpose: { type: Type.STRING },
                supportStrategy: { type: Type.STRING },
                materials: { type: Type.ARRAY, items: { type: Type.STRING } },
                outcomeGoal: { type: Type.STRING }
              },
              required: ['time', 'activity', 'notes', 'purpose', 'supportStrategy', 'materials', 'outcomeGoal']
            }
          }
        },
        required: ['id', 'title', 'description', 'schedule', 'theme', 'focusAreas', 'energyLevel', 'goals', 'riskManagement']
      }
    }
  },
  required: ['plans']
};

// Schema for School Mode
const schoolSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    plans: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          theme: { type: Type.STRING, enum: ['balanced', 'calm', 'active'] },
          focusAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
          learningType: { type: Type.STRING },
          goals: { type: Type.ARRAY, items: { type: Type.STRING } },
          riskManagement: { type: Type.ARRAY, items: { type: Type.STRING } },
          schedule: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                activity: { type: Type.STRING },
                notes: { type: Type.STRING },
                purpose: { type: Type.STRING },
                supportStrategy: { type: Type.STRING },
                materials: { type: Type.ARRAY, items: { type: Type.STRING } },
                outcomeGoal: { type: Type.STRING },
                nesaOutcome: { type: Type.STRING }
              },
              required: ['time', 'activity', 'notes', 'purpose', 'supportStrategy', 'materials', 'outcomeGoal', 'nesaOutcome']
            }
          }
        },
        required: ['id', 'title', 'description', 'schedule', 'theme', 'focusAreas', 'learningType', 'goals', 'riskManagement']
      }
    }
  },
  required: ['plans']
};

export const generatePlans = async (
  participant: Participant & { disorders?: string[], personalityType?: string },
  time: SupportTime,
  hobbies: string[],
  boundaries: string[],
  mode: PlanMode,
  focusArea: FocusArea,
  learningStyle?: string,
  subjects?: string[]
): Promise<GeneratedPlans> => {
  
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const durationMsg = `The support session is from ${time.startTime} to ${time.endTime}.`;
  
  const focusDescriptions: Record<FocusArea, string> = {
    'independence': 'Focus heavily on life skills, self-regulation, and completing tasks without assistance.',
    'social-skills': 'Prioritize activities involving communication, turn-taking, and social observation/interaction.',
    'motor-skills': 'Focus on fine and gross motor activities, coordination, and physical dexterity.',
    'emotional-regulation': 'Focus on calming strategies, identifying emotions, and sensory regulation.',
    'confidence': 'Focus on achievable challenges, creative expression, and leadership within activities.',
    'fitness': 'Focus on physical exertion, sports, walks, and body movement.',
    'general': 'A well-rounded support session engaging the participant\'s interests.'
  };

  const selectedFocusDescription = focusDescriptions[focusArea] || focusDescriptions.general;

  const basePrompt = `
    You are an expert NDIS planner creating activity timetables for a support worker.
    
    Participant Details:
    - Age: ${participant.age}
    - Name: ${participant.name || 'The Participant'}
    - Personality: ${participant.personalityType || 'Not specified'}
    - Conditions/Diagnosis: ${participant.disorders?.length ? participant.disorders.join(', ') : 'None specified'}
    - Hobbies/Interests: ${hobbies.length > 0 ? hobbies.join(', ') : 'General age-appropriate activities'}
    - Boundaries/Dislikes (MUST AVOID): ${boundaries.length > 0 ? boundaries.join(', ') : 'None specified'}
    
    Time Constraints:
    - ${durationMsg}
    
    **PRIMARY SKILL FOCUS: ${focusArea.toUpperCase().replace('-', ' ')}**
    - ${selectedFocusDescription}
    - Ensure at least 50% of activities relate to this focus.

    Task:
    Generate exactly 3 distinct timetables based on the above details.
    1. "Balanced Mix": A mix of physical activities and arts/crafts. Balanced pacing.
    2. "Calm & Creative": Arts, crafts, sensory-friendly, relaxing activities only. Gentle pacing.
    3. "Active & Physical": Movement-based, outdoor (if appropriate), physical exercises.

    Rules:
    - Strictly respect the Boundaries/Dislikes.
    - Incorporate the Hobbies where they fit the theme.
    - Break the time into realistic chunks (e.g., 30-60 mins depending on age). Younger children need shorter blocks.
    - Fill the entire duration from ${time.startTime} to ${time.endTime}.
    - Ensure start and end times are sequential.
    - Use specific times (e.g., "12:00 PM - 12:30 PM").
  `;

  let specificPrompt = '';
  let selectedSchema: Schema;

  if (mode === 'professional') {
    selectedSchema = professionalSchema;
    specificPrompt = `
      **MODE: PROFESSIONAL DETAILED SESSION PLAN**
      
      For each plan, you MUST provide a detailed professional report suitable for NDIS documentation.
      
      Include:
      - **Focus Areas**: Include '${focusArea.replace('-', ' ')}' and others.
      - **Energy Level**: Low, Balanced, or High.
      - **Goals**: 2-4 developmental goals based on age/hobbies (e.g., "Improve hand-eye coordination").
      - **Risk Management**: Explicitly mention precautions based on boundaries (e.g., "Monitor hydration due to heat sensitivity").
      
      For EACH activity slot, provide:
      - **Purpose**: Why are we doing this? (e.g., "To build fine motor skills").
      - **Support Strategy**: Step-by-step guidance for the support worker (e.g., "Demonstrate first, then allow participant to try. Offer verbal prompts.").
      - **Materials Needed**: List of items (e.g., "Paper, Crayons, Music").
      - **Outcome Goal**: Expected result (e.g., "Participant engages for 15 mins").
      - **Notes**: A short 1-sentence summary of the activity for quick reading.
      
      Ensure tone is professional, clinical yet person-centered.
    `;
  } else if (mode === 'school') {
    selectedSchema = schoolSchema;
    specificPrompt = `
      **MODE: SCHOOL / NESA CURRICULUM PLAN**
      
      You are an Educational Support Planner. Create plans aligned with NESA (NSW Education Standards Authority) outcomes suitable for the participant's age and conditions.
      
      Participant Context:
      - Age: ${participant.age}
      - Diagnosis: ${participant.disorders?.join(', ') || 'None'}
      - Personality: ${participant.personalityType || 'Not specified'}
      
      **LEARNING STYLE: ${learningStyle || 'Mixed'}**
      - You MUST tailor the activities to this style.
      - If 'Project-Based', activities must be hands-on, building, or creating real-world items.
      - If 'Visual', use diagrams, drawing, videos, and visual aids.
      - If 'Kinaesthetic', use movement, physical objects, and active learning.
      
      **SUBJECT FOCUS:** ${subjects && subjects.length > 0 ? subjects.join(', ') : 'Generator Choice (Select age-appropriate subjects)'}
      - If subjects are specified, you MUST include them.
      - **CRITICAL:** Combine the Subject with the Learning Style. 
        - Example: If Subject is 'Maths' and Style is 'Project-Based', do NOT just do a worksheet. Build a cardboard rocket and measure panels.
        - Example: If Subject is 'English' and Style is 'Visual', draw a storyboard or comic strip.
      
      Include:
      - **Learning Type**: Confirm the learning style used (e.g., ${learningStyle || 'Mixed'}).
      - **Goals**: 2-4 educational goals.
      - **Risk Management**: Classroom/Environment safety.
      
      For EACH activity slot, provide:
      - **Activity**: Educational activity name.
      - **NESA Outcome**: Specific NESA outcome code or description (e.g., "EN1-2A: composes simple texts").
      - **Purpose**: Educational objective.
      - **Support Strategy**: How to scaffold the learning for their specific diagnosis/needs.
      - **Materials Needed**: Educational resources.
      - **Outcome Goal**: Success criteria.
      - **Notes**: Brief instructions.
      
      Ensure activities are strictly age-appropriate and curriculum-aligned but adapted for their specific needs.
    `;
  } else {
    selectedSchema = basicSchema;
    specificPrompt = `
      **MODE: BASIC TIMETABLE**
      Provide a simple, clear schedule.
      For each activity, provide a short 'notes' field describing the activity briefly.
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: basePrompt + specificPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: selectedSchema,
        systemInstruction: "You are a helpful, professional NDIS coordinator assistant. Output valid JSON.",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as GeneratedPlans;

  } catch (error) {
    console.error("Error generating plans:", error);
    throw error;
  }
};

export const regenerateActivity = async (
  currentActivity: ActivitySlot,
  participant: Participant,
  instruction: string
): Promise<ActivitySlot> => {
  
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const prompt = `
    You are an NDIS support planner.
    
    Current Activity:
    - Time: ${currentActivity.time}
    - Activity: ${currentActivity.activity}
    - Purpose: ${currentActivity.purpose || 'N/A'}
    - Strategy: ${currentActivity.supportStrategy || 'N/A'}
    
    Participant: ${participant.name || 'The Participant'} (${participant.age} years old)
    
    User Instruction for Change: "${instruction}"
    
    Task: Regenerate this SINGLE activity slot based on the instruction. Keep the time the same unless asked to change.
    Ensure the new activity is age-appropriate and safe.
    
    Output JSON matching the schema:
    {
      "time": "...",
      "activity": "...",
      "notes": "...",
      "purpose": "...",
      "supportStrategy": "...",
      "materials": ["..."],
      "outcomeGoal": "..."
    }
  `;

  const activitySchema: Schema = {
    type: Type.OBJECT,
    properties: {
      time: { type: Type.STRING },
      activity: { type: Type.STRING },
      notes: { type: Type.STRING },
      purpose: { type: Type.STRING },
      supportStrategy: { type: Type.STRING },
      materials: { type: Type.ARRAY, items: { type: Type.STRING } },
      outcomeGoal: { type: Type.STRING }
    },
    required: ['time', 'activity', 'notes', 'purpose', 'supportStrategy', 'materials', 'outcomeGoal']
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: activitySchema,
        systemInstruction: "You are a helpful NDIS assistant. Output valid JSON for a single activity slot.",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as ActivitySlot;

  } catch (error) {
    console.error("Error regenerating activity:", error);
    throw error;
  }
};

export const generateDetailedLog = async (
  log: ShiftNote,
  profile: ParticipantProfile
): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const prompt = `
    You are an expert NDIS and School Support Coordinator.
    
    Participant: ${profile.name} (Age: ${profile.age})
    Conditions: ${profile.disorders?.join(', ') || 'None'}
    
    Session Date: ${new Date(log.date).toLocaleDateString()}
    Time: ${log.startTime} - ${log.endTime}
    
    Activities Completed:
    ${log.activitiesCompleted.map(a => `- ${a}`).join('\n')}
    
    Staff Notes/Observations:
    ${log.notes}
    
    TASK: Generate a formal, professional session log in the EXACT format below.
    Do not use markdown bolding (**) for the headers, use the exact headers provided.
    
    FORMAT REQUIRED:
    
    [List relevant subjects here, comma separated e.g. English, Creative Arts]
    
    __KEY Activities/Games/Experiences/Interactions/Conversations
    • [Bullet point detailed description of activity 1]
    • [Bullet point detailed description of activity 2]
    
    __Observations
    [Paragraph describing engagement, behavior, skills shown, challenges]
    
    __Materials and Resources
    [List materials used]
    
    __Key Learning Areas Explored
    [List subjects/areas]
    
    Learning Area
    [Narrative paragraph linking activities to learning areas and outcomes]
    
    NESA Outcomes
    [List relevant NESA codes if applicable, or NDIS goal codes]
    
    Skills Developed
    [List skills]
    
    __Learning Evaluation
    Syllabus Content and Outcomes REVIEWED?
    
    [Paragraph evaluating success against outcomes]
    
    Reflection
    [Paragraph on participant's overall journey during the session]
    
    __New Interests/Themes/Skills/Topics to Explore?
    • [Bullet points]
    
    __Facilitator Evaluation/To Do List
    • [Bullet points for next steps]
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return text;

  } catch (error) {
    console.error("Error generating detailed log:", error);
    throw error;
  }
};