import type { StudioProjectState, VaultDiscoveryInput, VaultVideoItem } from '../types/studio';

export function buildProductionPackMarkdown(state: StudioProjectState): string {
  const { discovery, trendPulse, selectedTrendIds, skippedTrends, concepts, selectedConceptId, script, storyboard, flowData } =
    state;
  const concept = concepts.find((c) => c.id === selectedConceptId);
  const selectedTrends = (trendPulse?.trends ?? []).filter((t) => selectedTrendIds.includes(t.id));

  const lines: string[] = [];
  lines.push('# AI VIDEO CREATIVE STUDIO — GOOGLE FLOW PRODUCTION PACK');
  lines.push('> From Idea to Production-Ready AI Video');
  lines.push('> Note: This production pack contains your plan, reference image prompts, and Flow-ready shot cards. Final video generation, timeline editing, and export happen inside Google Flow.');
  lines.push('');

  lines.push('---');
  lines.push('## 1. Project Brief & Approved Concept');
  lines.push('');
  lines.push(`- **Mode:** ${discovery.mode === 'ad' ? 'AI Advertisement Creator' : 'AI Reel Production Creator'}`);
  if (discovery.mode === 'ad') {
    lines.push(`- **Product / Service & #1 Benefit:** ${discovery.productAndBenefit}`);
    lines.push(`- **Target Customer:** ${discovery.targetCustomer}`);
    lines.push(`- **Main Goal & CTA:** ${discovery.goalAndCta}`);
    lines.push(`- **Existing Assets:** ${discovery.existingAssets}`);
  } else {
    lines.push(`- **Video Topic / Core Idea:** ${discovery.topicAndIdea}`);
    lines.push(`- **Target Audience:** ${discovery.targetAudience}`);
    lines.push(`- **Viewer Takeaway:** ${discovery.viewerTakeaway}`);
    lines.push(`- **Visual Anchor:** ${discovery.visualAnchor}`);
  }
  lines.push(`- **Platform & Aspect Ratio:** ${discovery.platform} (${discovery.aspectRatio})`);
  lines.push(`- **Duration:** ${discovery.duration}`);
  lines.push(`- **Language:** ${discovery.language}`);
  lines.push(`- **Look & Vibe:** ${discovery.lookAndVibe}`);
  lines.push(
    `- **Trend Angle:** ${
      skippedTrends || selectedTrends.length === 0
        ? 'Evergreen (Timeless)'
        : selectedTrends.map((t) => `${t.category}: ${t.title}`).join(' | ')
    }`
  );
  lines.push('');

  if (concept) {
    lines.push(`### Approved Concept: ${concept.title}`);
    lines.push(`- **Core Idea:** ${concept.coreIdea}`);
    lines.push(`- **Opening Hook (First 3s):** ${concept.openingHook}`);
    lines.push(`- **Storytelling Approach:** ${concept.storytellingApproach}`);
    lines.push(`- **Visual Direction:** ${concept.visualDirection}`);
    lines.push(`- **Suggested Ending:** ${concept.suggestedEnding}`);
    lines.push('');
  }

  lines.push('---');
  lines.push('## 2. Final Script & Time-Coded Voiceover Sequence');
  lines.push('');
  if (script) {
    lines.push(`**Title:** ${script.title}  `);
    lines.push(`**Duration:** ${script.totalDuration} · **Language:** ${script.language} · **Tone:** ${script.tone}`);
    lines.push('');
    lines.push(`**Opening Hook:** ${script.openingHook}`);
    lines.push('');
    for (const s of script.scenes) {
      lines.push(`#### Scene ${s.sceneNumber} (${s.timecode}) — ${s.speaker}`);
      lines.push(`- **Voiceover / Dialogue:** ${s.voiceover}`);
      lines.push(`- **On-Screen Text:** ${s.onScreenText}`);
      lines.push(`- **Pacing Note:** ${s.pacingNote}`);
      lines.push('');
    }
    lines.push(`**Call to Action:** ${script.callToAction}`);
    lines.push('');
  }

  lines.push('---');
  lines.push('## 3. Complete Storyboard Table');
  lines.push('');
  if (storyboard.length > 0) {
    lines.push('| Scene | Duration | Purpose | Framing & Camera | Visual Action | Voiceover / On-Screen Text | Transition |');
    lines.push('| --- | --- | --- | --- | --- | --- | --- |');
    for (const sc of storyboard) {
      const clean = (val: string) => (val || '').replace(/\|/g, '/').replace(/\n/g, ' ');
      lines.push(
        `| ${sc.sceneNumber}. ${clean(sc.title)} | ${clean(sc.estimatedDuration)} | ${clean(sc.purpose)} | ${clean(sc.cameraAngleAndFraming)} / ${clean(sc.cameraMovement)} | ${clean(sc.action)} (${clean(sc.lightingAndColorMood)}) | VO: ${clean(sc.voiceoverOrDialogue)} / Text: ${clean(sc.onScreenText)} | ${clean(sc.transition)} |`
      );
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('## 4. Phase 1: "Ingredients" Reference Image Prompts');
  lines.push('');
  if (flowData?.ingredients.length) {
    for (const ing of flowData.ingredients) {
      lines.push(`### ${ing.type}: ${ing.name} (${ing.aspectRatio})`);
      lines.push(`- **Purpose:** ${ing.purpose}`);
      lines.push(`- **Copy-Paste Reference Image Prompt:**`);
      lines.push('```text');
      lines.push(ing.prompt);
      lines.push('```');
      lines.push(`- **Consistency Tip:** ${ing.consistencyTips}`);
      lines.push(`- **Google Flow Drawer Note:** ${ing.flowDrawerNote}`);
      lines.push('');
    }
  }

  lines.push('---');
  lines.push('## 5. Phase 2: Google Flow Scene Shot Cards');
  lines.push('');
  if (flowData?.shotCards.length) {
    for (const card of flowData.shotCards) {
      lines.push(`### Scene ${card.sceneNumber}: ${card.sceneTitle} (${card.estimatedDuration})`);
      lines.push(`- **Recommended Flow Mode:** ${card.recommendedFlowMode} — ${card.modeRationale}`);
      lines.push(
        `- **Ingredients to Attach:** ${
          card.ingredientsToAttach.length > 0 ? card.ingredientsToAttach.join(', ') : 'None (Text-to-Video)'
        }`
      );
      lines.push(`- **Flow Camera Control Setting:** ${card.flowCameraControl}`);
      lines.push('');
      lines.push('**Main Video Prompt:**');
      lines.push('```text');
      lines.push(card.mainVideoPrompt);
      lines.push('```');
      if (card.startFramePrompt) {
        lines.push('**Start Frame Prompt:**');
        lines.push('```text');
        lines.push(card.startFramePrompt);
        lines.push('```');
      }
      if (card.endFramePrompt) {
        lines.push('**End Frame Prompt:**');
        lines.push('```text');
        lines.push(card.endFramePrompt);
        lines.push('```');
      }
      lines.push(`- **Veo Native Audio & SFX Cue:** ${card.veoAudioAndSfxCue}`);
      lines.push(`- **Continuity Check:** ${card.continuityCheck}`);
      if (card.flowEditPrompt) {
        lines.push('**Flow Edit Prompt (Retouch):**');
        lines.push('```text');
        lines.push(card.flowEditPrompt);
        lines.push('```');
      }
      lines.push('');
    }
  }

  if (flowData?.packExtras) {
    lines.push('---');
    lines.push('## 6. Character & Visual Consistency Checklist');
    lines.push('');
    for (const item of flowData.packExtras.consistencyChecklist) {
      lines.push(`- [ ] ${item}`);
    }
    lines.push('');

    lines.push('---');
    lines.push('## 7. Phase 3: Google Flow Scene Builder & Editing Sequence');
    lines.push('');
    for (const step of flowData.packExtras.sceneBuilderSequence) {
      lines.push(`${step.step}. **${step.title}** — ${step.action} *(Tip: ${step.tip})*`);
    }
    lines.push('');

    lines.push('---');
    lines.push('## 8. Beginner Production & Credit-Saving Checklist');
    lines.push('');
    for (const tip of flowData.packExtras.creditSavingChecklist) {
      lines.push(`- **[${tip.mode}] ${tip.title}:** ${tip.detail}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function downloadTextFile(content: string, filename: string, mime = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function isVaultItemReady(item: VaultVideoItem): boolean {
  const hasPhase1 = (item.savedFlowData?.ingredients?.length ?? 0) > 0;
  const hasPhase2 = (item.savedFlowData?.shotCards?.length ?? 0) > 0;
  return item.status === 'ready' || (hasPhase1 && hasPhase2);
}

export function buildVaultCsv(
  items: VaultVideoItem[],
  discovery: VaultDiscoveryInput
): string {
  const headers = [
    'ID',
    'Week',
    'Pillar',
    'Topic',
    'Hook',
    'Status',
    'Skill / Product',
    'Target Audience',
    'Primary Goal',
    'Saved Script Title',
    'Saved Script Voiceover',
    'Phase 1 Ingredient Prompts Count',
    'Phase 1 Reference Image Prompts',
    'Phase 2 Scene Shot Cards Count',
    'Phase 2 Main Video Prompts',
    'Phase 2 Google Flow Shot Cards (Full)',
    'Last Updated',
  ];

  const rows = items.map((item) => {
    const scriptVo = item.savedScript
      ? item.savedScript.scenes.map((s) => `[${s.timecode}] ${s.voiceover}`).join(' | ')
      : '';

    const ingredients = item.savedFlowData?.ingredients ?? [];
    const phase1Prompts = ingredients
      .map(
        (ing) =>
          `[${ing.type}] ${ing.name} (${ing.aspectRatio}): ${ing.prompt} (Flow Drawer: ${ing.flowDrawerNote})`
      )
      .join(' || ');

    const shotCards = item.savedFlowData?.shotCards ?? [];
    const phase2MainPrompts = shotCards
      .map((card) => `Scene ${card.sceneNumber} (${card.sceneTitle}): ${card.mainVideoPrompt}`)
      .join(' || ');

    const phase2FullCards = shotCards
      .map((card) => {
        const parts = [
          `Scene ${card.sceneNumber}: ${card.sceneTitle}`,
          `Duration: ${card.estimatedDuration}`,
          `Flow Mode: ${card.recommendedFlowMode}`,
          `Ingredients to Attach: ${card.ingredientsToAttach.length ? card.ingredientsToAttach.join(', ') : 'None'}`,
          `Camera Control: ${card.flowCameraControl}`,
          `Start Frame Prompt: ${card.startFramePrompt}`,
          `End Frame Prompt: ${card.endFramePrompt}`,
          `Main Video Prompt: ${card.mainVideoPrompt}`,
          `Audio/SFX Cue: ${card.veoAudioAndSfxCue}`,
          `Continuity Check: ${card.continuityCheck}`,
        ];
        if (card.flowEditPrompt) {
          parts.push(`Flow Edit Prompt: ${card.flowEditPrompt}`);
        }
        return parts.join(' | ');
      })
      .join(' || ');

    return [
      item.id,
      item.week,
      item.pillar,
      item.topic,
      item.hook,
      isVaultItemReady(item) ? 'Ready' : 'Planned',
      discovery.skillOrProduct,
      discovery.audience,
      discovery.primaryGoal,
      item.savedScript?.title ?? '',
      scriptVo,
      ingredients.length,
      phase1Prompts,
      shotCards.length,
      phase2MainPrompts,
      phase2FullCards,
      item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Include UTF-8 BOM so Excel and Google Sheets render characters cleanly
  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}
