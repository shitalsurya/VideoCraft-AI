import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Pencil } from 'lucide-react';
import type { DiscoveryAnswers } from '../types/studio';

interface QuestionDef {
  key: keyof DiscoveryAnswers;
  number: number;
  title: string;
  explanation: string;
  placeholder: string;
  chips: string[];
  multiline?: boolean;
  isPlatform?: boolean;
  isLanguage?: boolean;
}

function getQuestionsForMode(mode: DiscoveryAnswers['mode']): QuestionDef[] {
  const modeSpecific: QuestionDef[] =
    mode === 'ad'
      ? [
          {
            key: 'productAndBenefit',
            number: 1,
            title: 'What is your product or service, and its #1 customer benefit?',
            explanation:
              'Describe what you are promoting in plain English and the single biggest result your customer gets.',
            placeholder:
              'e.g., Cold-brew matcha latte concentrate that gives smooth energy in 10 seconds with zero crash',
            multiline: true,
            chips: [
              'Artisanal cold-brew coffee concentrate — cafe taste at home in 10 seconds',
              'Organic Vitamin C glow serum — visibly brighter skin in 14 days',
              'Local boutique dental studio — painless 45-minute whitening for busy professionals',
              'Smart posture-correcting desk lamp — eliminates afternoon eye strain',
            ],
          },
          {
            key: 'targetCustomer',
            number: 2,
            title: 'Who is your ideal target customer?',
            explanation:
              'Think of one real person watching this ad. Knowing who they are shapes the voice, setting, and pacing.',
            placeholder: 'e.g., Busy remote professionals aged 25–40 who want quick, healthy morning habits',
            chips: [
              'Busy young professionals (25–40) short on morning time',
              'Health-conscious parents looking for clean everyday products',
              'Small business owners wanting faster, simpler workflows',
              'Gen-Z style & lifestyle shoppers discovering brands on social',
            ],
          },
          {
            key: 'goalAndCta',
            number: 3,
            title: 'What is your main goal & call to action?',
            explanation:
              'Pick the exact action you want viewers to take right after the video finishes.',
            placeholder: 'e.g., Shop Online — 20% off first starter kit',
            chips: ['Shop Online', 'Book a Call', 'Visit Local Store', 'Sign Up / Follow'],
          },
          {
            key: 'existingAssets',
            number: 4,
            title: 'Do you already have real product or brand photos?',
            explanation:
              'Google Flow lets you upload real photos into its Ingredients drawer so your actual product stays consistent in every shot.',
            placeholder: 'Select an option above or describe the photos you have',
            chips: [
              'I have real product/brand photos for Flow Ingredients',
              'Generate everything from scratch',
            ],
          },
        ]
      : [
          {
            key: 'topicAndIdea',
            number: 1,
            title: 'What is your video topic or core idea?',
            explanation:
              'Share the story, lesson, or moment you want to bring to life. One or two simple sentences is all you need.',
            placeholder:
              'e.g., Why waking up 20 minutes before sunrise transforms creative focus',
            multiline: true,
            chips: [
              '3 hidden coffee brewing mistakes ruining your morning cup',
              'A day in the life of a quiet Japanese ceramic studio at dawn',
              'How ancient Roman concrete repairs itself after 2,000 years',
              '5-minute desk reset ritual to clear mental clutter after work',
            ],
          },
          {
            key: 'targetAudience',
            number: 2,
            title: 'Who is your target audience?',
            explanation:
              'Tell us who should stop scrolling for this reel so we match their curiosity and taste.',
            placeholder: 'e.g., Curious lifelong learners, indie creators, and design lovers',
            chips: [
              'Curious everyday learners who love bite-sized visual explainers',
              'Creative entrepreneurs & solo makers seeking daily inspiration',
              'Food, coffee, and lifestyle enthusiasts on social feeds',
              'Design, architecture, and visual storytelling fans',
            ],
          },
          {
            key: 'viewerTakeaway',
            number: 3,
            title: 'What should the viewer take away?',
            explanation:
              'Choose the primary feeling or action that signals your reel succeeded.',
            placeholder: 'e.g., Save & share with a friend who needs this tip',
            chips: ['Learn a quick tip', 'Feel inspired', 'Save & share', 'Follow for more'],
          },
          {
            key: 'visualAnchor',
            number: 4,
            title: 'What is your visual anchor?',
            explanation:
              'Decide whether viewers follow one recurring character/host across scenes or focus purely on cinematic environments and objects.',
            placeholder: 'Choose an anchor style or describe your host/subject',
            chips: ['Consistent main character/host', 'Purely scenic / object visuals'],
          },
        ];

  const shared: QuestionDef[] = [
    {
      key: 'platform',
      number: 5,
      title: 'Where will you post this video?',
      explanation:
        'Selecting your destination automatically configures the right aspect ratio for your storyboard and Google Flow shots.',
      placeholder: 'e.g., Reels / Shorts / TikTok',
      isPlatform: true,
      chips: [
        'Reels / Shorts / TikTok (Auto-sets 9:16)',
        'YouTube / Website (Auto-sets 16:9)',
        'Instagram Feed / LinkedIn (Auto-sets 1:1)',
      ],
    },
    {
      key: 'duration',
      number: 6,
      title: 'How long should the video be?',
      explanation:
        'Google Flow works best in connected 5–8 second scenes. Shorter videos use fewer credits and punch harder.',
      placeholder: 'e.g., 30s Standard',
      chips: ['15s Punchy Hook', '30s Standard', '45s–60s Detailed'],
    },
    {
      key: 'language',
      number: 7,
      title: 'Which language should the script and voiceover use?',
      explanation:
        'Your spoken voiceover, dialogue, and on-screen text suggestions will be written naturally in this language.',
      placeholder: 'Type any language (e.g., French, Tamil, Portuguese, Japanese...)',
      isLanguage: true,
      chips: ['English', 'Hindi', 'Spanish', 'Custom...'],
    },
    {
      key: 'lookAndVibe',
      number: 8,
      title: 'What look and vibe fits best?',
      explanation:
        'This locks in lighting temperature, color grading, and camera pacing across every scene.',
      placeholder: 'e.g., Warm & friendly lifestyle with natural morning sunlight',
      chips: [
        'Warm & friendly lifestyle',
        'Bold & energetic commercial',
        'Cinematic & dramatic storytelling',
        'Clean modern studio',
      ],
    },
  ];

  return [...modeSpecific, ...shared];
}

function inferAspectRatio(platformText: string): '9:16' | '16:9' | '1:1' {
  const lower = platformText.toLowerCase();
  if (lower.includes('16:9') || lower.includes('youtube') || lower.includes('website')) {
    return '16:9';
  }
  if (lower.includes('1:1') || lower.includes('feed') || lower.includes('linkedin')) {
    return '1:1';
  }
  return '9:16';
}

interface DiscoveryWizardProps {
  discovery: DiscoveryAnswers;
  stepIndex: number;
  completed: boolean;
  onUpdateDiscovery: (patch: Partial<DiscoveryAnswers>) => void;
  onChangeStepIndex: (index: number) => void;
  onCompleteDiscovery: () => void;
  onContinueToTrends: () => void;
  onBackToWelcome: () => void;
}

export function DiscoveryWizard({
  discovery,
  stepIndex,
  completed,
  onUpdateDiscovery,
  onChangeStepIndex,
  onCompleteDiscovery,
  onContinueToTrends,
  onBackToWelcome,
}: DiscoveryWizardProps) {
  const questions = getQuestionsForMode(discovery.mode);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [editingField, setEditingField] = useState<keyof DiscoveryAnswers | null>(null);
  const [showSummary, setShowSummary] = useState(completed);

  useEffect(() => {
    setShowSummary(completed);
  }, [completed]);

  const safeIndex = Math.min(Math.max(stepIndex, 0), questions.length - 1);
  const currentQ = questions[safeIndex];
  const currentValue = String(discovery[currentQ.key] ?? '');

  const handleChipClick = (chip: string) => {
    if (currentQ.isLanguage && chip === 'Custom...') {
      onUpdateDiscovery({ language: '' });
      window.setTimeout(() => inputRef.current?.focus(), 30);
      return;
    }
    if (currentQ.isPlatform) {
      onUpdateDiscovery({
        platform: chip,
        aspectRatio: inferAspectRatio(chip),
      });
      return;
    }
    onUpdateDiscovery({ [currentQ.key]: chip } as Partial<DiscoveryAnswers>);
  };

  const handleInputChange = (value: string) => {
    if (currentQ.isPlatform) {
      onUpdateDiscovery({
        platform: value,
        aspectRatio: inferAspectRatio(value),
      });
    } else {
      onUpdateDiscovery({ [currentQ.key]: value } as Partial<DiscoveryAnswers>);
    }
  };

  const handleNext = () => {
    if (!currentValue.trim()) return;
    if (safeIndex < questions.length - 1) {
      onChangeStepIndex(safeIndex + 1);
    } else {
      onCompleteDiscovery();
      setShowSummary(true);
    }
  };

  const handleBack = () => {
    if (safeIndex > 0) {
      onChangeStepIndex(safeIndex - 1);
    } else {
      onBackToWelcome();
    }
  };

  // Summary Card View at End of Step 1
  if (showSummary) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Step 1 Complete · {discovery.mode === 'ad' ? 'Advertisement Mode' : 'Reel Production Mode'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Project Discovery Summary
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Review your brief below. You can click Edit on any field at any time without resetting
              your project.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowSummary(false);
              onChangeStepIndex(0);
            }}
            className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Walk through questions again
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] divide-y divide-slate-100 dark:divide-slate-800/80">
          {questions.map((q) => {
            const val = String(discovery[q.key] ?? '');
            const isEditing = editingField === q.key;

            return (
              <div key={q.key} className="p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">0{q.number}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">{q.title}</span>
                    </div>

                    {!isEditing && (
                      <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-white pt-0.5">
                        {val || <span className="text-slate-400 italic">Not set yet</span>}
                        {q.isPlatform && (
                          <span className="ml-2 font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                            [{discovery.aspectRatio}]
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={() => setEditingField(q.key)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingField(null)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      <span>Done</span>
                    </button>
                  )}
                </div>

                {isEditing && (
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-wrap gap-2">
                      {q.chips
                        .filter((c) => c !== 'Custom...')
                        .map((chip) => {
                          const active = val === chip;
                          return (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => {
                                if (q.isPlatform) {
                                  onUpdateDiscovery({
                                    platform: chip,
                                    aspectRatio: inferAspectRatio(chip),
                                  });
                                } else {
                                  onUpdateDiscovery({ [q.key]: chip } as Partial<DiscoveryAnswers>);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer text-left ${
                                active
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                              }`}
                            >
                              {chip}
                            </button>
                          );
                        })}
                    </div>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (q.isPlatform) {
                          onUpdateDiscovery({ platform: v, aspectRatio: inferAspectRatio(v) });
                        } else {
                          onUpdateDiscovery({ [q.key]: v } as Partial<DiscoveryAnswers>);
                        }
                      }}
                      placeholder={q.placeholder}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setShowSummary(false);
              onChangeStepIndex(questions.length - 1);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Question 8</span>
          </button>

          <button
            type="button"
            onClick={onContinueToTrends}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>Continue to Trend Pulse</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // One-Question-at-a-Time Interactive Wizard
  const progressPct = Math.round(((safeIndex + 1) / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Sub-progress header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {discovery.mode === 'ad'
              ? 'Mode 1 · AI Advertisement Creator'
              : 'Mode 2 · AI Reel Production Creator'}
          </span>
          <span className="font-mono tabular-nums">
            Question {safeIndex + 1} of {questions.length}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Single-Question Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
            Question 0{currentQ.number}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-snug">
            {currentQ.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {currentQ.explanation}
          </p>
        </div>

        {/* Quick-Pick Suggestion Chips */}
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Quick-pick suggestions (click to select or customize below)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.chips.map((chip) => {
              const isSelected =
                chip !== 'Custom...' && currentValue.trim().toLowerCase() === chip.toLowerCase();
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleChipClick(chip)}
                  className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700/80 hover:border-blue-500 dark:hover:border-blue-400'
                  }`}
                >
                  <span className="leading-snug">{chip}</span>
                  {isSelected && <Check className="w-4 h-4 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Plain Text Input */}
        <div className="space-y-2">
          <label
            htmlFor={`discovery-${currentQ.key}`}
            className="block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Your answer
          </label>
          {currentQ.multiline ? (
            <textarea
              id={`discovery-${currentQ.key}`}
              ref={(el) => {
                inputRef.current = el;
              }}
              rows={3}
              value={currentValue}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={currentQ.placeholder}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          ) : (
            <input
              id={`discovery-${currentQ.key}`}
              ref={(el) => {
                inputRef.current = el;
              }}
              type="text"
              value={currentValue}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && currentValue.trim()) {
                  e.preventDefault();
                  handleNext();
                }
              }}
              placeholder={currentQ.placeholder}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          )}

          {currentQ.isPlatform && currentValue && (
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
              Auto-configured aspect ratio:{' '}
              <span className="font-mono tabular-nums">{discovery.aspectRatio}</span>
            </p>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{safeIndex === 0 ? 'Change Mode' : 'Back'}</span>
          </button>

          <div className="flex items-center gap-3">
            {completed && (
              <button
                type="button"
                onClick={() => setShowSummary(true)}
                className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                View Summary
              </button>
            )}
            <button
              type="button"
              disabled={!currentValue.trim()}
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <span>{safeIndex === questions.length - 1 ? 'Review Summary' : 'Next'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
