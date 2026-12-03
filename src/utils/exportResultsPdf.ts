import { jsPDF } from 'jspdf';
import { ConsolidatedBlock, ParticipantInfo } from '../shared/principles';

interface ExportResultsPdfParams {
  sessionName: string;
  facilitatorName: string;
  sessionDate: Date;
  blocks: ConsolidatedBlock[];
  participants: ParticipantInfo[];
}

function slugifyFilename(value: string): string {
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || 'retrospectiva-agil';
}

function formatDateSpanish(date: Date): string {
  return new Intl.DateTimeFormat('es-EC', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function exportConsolidatedResultsPdf({
  sessionName,
  facilitatorName,
  sessionDate,
  blocks,
  participants,
}: ExportResultsPdfParams): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const includedParticipants = participants.filter((p) => !p.excludedFromResults);
  const excludedParticipants = participants.filter((p) => p.excludedFromResults);
  const totalParticipants = includedParticipants.length;
  const safeSessionName = sessionName.trim() || 'Retrospectiva de los principios de agilidad';
  const formattedDate = formatDateSpanish(sessionDate);

  // --- Corporate Header Banner (Banco Guayaquil Navy + Magenta accent) ---
  const headerHeight = 36;
  doc.setFillColor(18, 28, 78); // #121C4E
  doc.rect(0, 0, pageWidth, headerHeight, 'F');

  doc.setFillColor(210, 0, 110); // #D2006E
  doc.rect(0, headerHeight, pageWidth, 2, 'F');

  // Kicker
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 195, 224);
  doc.text('RETROSPECTIVA DE LOS PRINCIPIOS DE AGILIDAD', marginX, 11);

  // Session Name Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(safeSessionName, contentWidth);
  doc.text(titleLines[0], marginX, 20);

  // Metadata Line: Date · Facilitator · Participants
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(226, 232, 240);
  const participantsLabel =
    excludedParticipants.length > 0
      ? `${totalParticipants} en cómputo (${excludedParticipants.length} ${
          excludedParticipants.length === 1 ? 'dejó de participar' : 'dejaron de participar'
        })`
      : `${totalParticipants} ${totalParticipants === 1 ? 'participante' : 'participantes'}`;
  const metaText = `Fecha: ${formattedDate}   |   Facilitador: ${facilitatorName}   |   ${participantsLabel}`;
  doc.text(metaText, marginX, 29.5);

  // --- Section Subtitle ---
  let cursorY = headerHeight + 9;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(18, 28, 78);
  doc.text('Torre Consolidada de los 12 Principios', marginX, cursorY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(82, 95, 127);
  doc.text(
    'Prioridad más alta arriba (01°) · Empates apilados por número de principio',
    pageWidth - marginX,
    cursorY,
    { align: 'right' }
  );

  cursorY += 4.5;

  // --- 12 Stacked Consolidated Blocks ---
  const rowHeight = excludedParticipants.length > 0 ? 15.6 : 16.5;
  const rowGap = excludedParticipants.length > 0 ? 2.1 : 2.4;

  blocks.forEach((item) => {
    const isFirst = item.towerPosition === 1;
    const isTopThree = item.towerPosition <= 3;
    const supportPct =
      totalParticipants > 0
        ? Math.min(100, Math.round((item.supportingVotes / totalParticipants) * 100))
        : 0;

    // Card Background & Border
    if (isTopThree) {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(210, 0, 110);
      doc.setLineWidth(0.35);
    } else {
      doc.setFillColor(246, 247, 250);
      doc.setDrawColor(226, 230, 240);
      doc.setLineWidth(0.25);
    }
    doc.roundedRect(marginX, cursorY, contentWidth, rowHeight, 2.2, 2.2, 'FD');

    // Rank Box on Left
    const rankBoxSize = 10.5;
    const rankBoxX = marginX + 3;
    const rankBoxY = cursorY + (rowHeight - rankBoxSize) / 2;

    if (isFirst) {
      doc.setFillColor(210, 0, 110);
      doc.roundedRect(rankBoxX, rankBoxY, rankBoxSize, rankBoxSize, 1.8, 1.8, 'F');
      doc.setTextColor(255, 255, 255);
    } else if (isTopThree) {
      doc.setFillColor(18, 28, 78);
      doc.roundedRect(rankBoxX, rankBoxY, rankBoxSize, rankBoxSize, 1.8, 1.8, 'F');
      doc.setTextColor(255, 255, 255);
    } else {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 230, 240);
      doc.roundedRect(rankBoxX, rankBoxY, rankBoxSize, rankBoxSize, 1.8, 1.8, 'FD');
      doc.setTextColor(18, 28, 78);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(
      `${String(item.towerPosition).padStart(2, '0')}°`,
      rankBoxX + rankBoxSize / 2,
      rankBoxY + 6.7,
      { align: 'center' }
    );

    // Principle Number + Title
    const textX = rankBoxX + rankBoxSize + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(210, 0, 110);
    doc.text(item.principle.code, textX, cursorY + 6.7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(18, 28, 78);
    doc.text(item.principle.title, textX + 6.5, cursorY + 6.7);

    if (item.isTied) {
      const titleWidth = doc.getTextWidth(item.principle.title);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(210, 0, 110);
      doc.text(
        `· Empate (Pos. ${item.consensusRank}° · N° ${item.principle.code})`,
        textX + 6.5 + titleWidth + 2,
        cursorY + 6.7
      );
    }

    // Principle Subtitle
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(82, 95, 127);
    doc.text(item.principle.subtitle, textX, cursorY + 12.2);

    // Right Consensus Stats + Mini Progress Bar
    const rightX = marginX + contentWidth - 4;
    const metricLabel =
      item.firstPlaceVotes > 0
        ? `${item.firstPlaceVotes} en 1° lugar · Prom. ${item.averagePosition.toFixed(1)}`
        : `${item.supportingVotes}/${totalParticipants} en Top ${item.decidingDepth} · Prom. ${item.averagePosition.toFixed(1)}`;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(82, 95, 127);
    doc.text(metricLabel, rightX, cursorY + 6.7, { align: 'right' });

    const barWidth = 34;
    const barHeight = 2;
    const barX = rightX - barWidth;
    const barY = cursorY + 10.4;

    doc.setFillColor(226, 230, 240);
    doc.roundedRect(barX, barY, barWidth, barHeight, 1, 1, 'F');

    if (isTopThree) {
      doc.setFillColor(210, 0, 110);
    } else {
      doc.setFillColor(100, 116, 139);
    }
    const filledWidth = Math.max(2.5, (barWidth * supportPct) / 100);
    doc.roundedRect(barX, barY, filledWidth, barHeight, 1, 1, 'F');

    cursorY += rowHeight + rowGap;
  });

  // --- Footer: Participants Roster & Excluded Participants ---
  const footerY = Math.min(cursorY + 2.5, pageHeight - (excludedParticipants.length > 0 ? 25 : 16));
  doc.setDrawColor(226, 230, 240);
  doc.setLineWidth(0.25);
  doc.line(marginX, footerY, pageWidth - marginX, footerY);

  const includedNames =
    includedParticipants.length > 0
      ? includedParticipants.map((p) => p.name).join(', ')
      : 'Sin participantes incluidos';

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(82, 95, 127);
  const includedLabelPrefix =
    excludedParticipants.length > 0
      ? `Participantes en cómputo (${includedParticipants.length}): `
      : `Participantes (${includedParticipants.length}): `;
  const rosterLines = doc.splitTextToSize(`${includedLabelPrefix}${includedNames}`, contentWidth);
  const visibleRosterLines = rosterLines.slice(0, 2);
  doc.text(visibleRosterLines, marginX, footerY + 4.4);

  if (excludedParticipants.length > 0) {
    const excludedY = footerY + 4.4 + visibleRosterLines.length * 3.5 + 1.2;
    const excludedNames = excludedParticipants.map((p) => p.name).join(', ');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(180, 83, 9); // #B45309
    const excludedLines = doc.splitTextToSize(
      `Dejaron de participar — excluidos del cómputo (${excludedParticipants.length}): ${excludedNames}`,
      contentWidth
    );
    doc.text(excludedLines.slice(0, 2), marginX, excludedY);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Derechos de autor: PowerFlow © 2026 por Javier Domínguez bajo CC BY-NC-SA 4.0',
    marginX,
    pageHeight - 6
  );
  doc.text(
    'Fuente: Manifiesto Ágil, 12 principios (2001)',
    pageWidth - marginX,
    pageHeight - 6,
    { align: 'right' }
  );

  const isoDate = sessionDate.toISOString().slice(0, 10);
  const fileName = `retrospectiva-${slugifyFilename(safeSessionName)}-${isoDate}.pdf`;
  doc.save(fileName);
}
