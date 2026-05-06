const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const htmlDir = path.resolve(__dirname, '../..');
const outputFile = path.resolve(__dirname, '..', 'src', 'data', 'questions.json');

const files = fs.readdirSync(htmlDir)
  .filter(f => f.endsWith('.html') && f.includes('ExamTopics'))
  .sort((a, b) => {
    const pA = parseInt(a.match(/Page (\d+)/)?.[1] || 0);
    const pB = parseInt(b.match(/Page (\d+)/)?.[1] || 0);
    return pA - pB;
  });

console.log(`Found ${files.length} HTML files.`);

const questions = [];

for (const file of files) {
  const pageNum = parseInt(file.match(/Page (\d+)/)?.[1] || 0);
  const html = fs.readFileSync(path.join(htmlDir, file), 'utf-8');
  const $ = cheerio.load(html);

  const cards = $('.exam-question-card').toArray();

  for (const cardEl of cards) {
    const $card = $(cardEl);

    const headerText = $card.find('.card-header').first().text().trim();
    const qNumMatch = headerText.match(/Question #(\d+)/);
    const questionNumber = qNumMatch ? parseInt(qNumMatch[1]) : 0;

    const questionId = $card.find('[data-id]').first().attr('data-id') || String(questionNumber);

    // Question text — convert <br> to newline
    const $qtextEl = $card.find('.card-text').first().clone();
    $qtextEl.find('br').replaceWith('\n');
    const questionText = $qtextEl.text().replace(/\n{3,}/g, '\n\n').trim();

    // Choices
    const choices = [];
    $card.find('.multi-choice-item').each((_, item) => {
      const $item = $(item);
      const letter = $item.find('.multi-choice-letter').attr('data-choice-letter') || '';
      const $clone = $item.clone();
      $clone.find('.multi-choice-letter').remove();
      $clone.find('.badge').remove();
      const text = $clone.text().replace(/\s+/g, ' ').trim();
      if (letter && text) choices.push({ letter, text });
    });

    // Correct answer — normalize to sorted uppercase e.g. "BE"
    const rawAnswer = $card.find('.correct-answer').first().text().trim();
    const correctAnswer = rawAnswer.replace(/[^A-Z]/gi, '').toUpperCase().split('').sort().join('');

    // Most voted from embedded JSON
    let mostVoted = null;
    const votedJson = $card.find('script[type="application/json"]').first().html();
    if (votedJson) {
      try {
        const votedData = JSON.parse(votedJson);
        const mv = votedData.find(v => v.is_most_voted);
        if (mv) {
          mostVoted = mv.voted_answers.replace(/[^A-Z]/gi, '').toUpperCase().split('').sort().join('');
        } else if (votedData.length > 0) {
          const top = votedData.reduce((a, b) => b.vote_count > a.vote_count ? b : a);
          mostVoted = top.voted_answers.replace(/[^A-Z]/gi, '').toUpperCase().split('').sort().join('');
        }
      } catch (e) { /* skip */ }
    }

    // Discussions from next sibling .modal-content
    const discussions = [];
    const $modal = $card.next('.modal-content');

    // Only top-level comment-containers (exclude nested replies for cleaner explanations)
    $modal.find('.discussion-container > .comment-container').each((_, comment) => {
      const $c = $(comment);
      const author = $c.find('.comment-username').first().text().trim();
      const selAnswerRaw = $c.find('.comment-selected-answers strong').first().text().trim();
      const selectedAnswer = selAnswerRaw
        ? selAnswerRaw.replace(/[^A-Z]/gi, '').toUpperCase().split('').sort().join('')
        : null;
      const content = $c.find('.comment-content').first().text().replace(/\s+/g, ' ').trim();
      const upvotes = parseInt($c.find('.upvote-count').first().text().trim() || '0');
      if (content) {
        discussions.push({ author, selectedAnswer, content, upvotes });
      }
    });

    // Sort by upvotes descending
    discussions.sort((a, b) => b.upvotes - a.upvotes);

    if (questionText && choices.length >= 2 && correctAnswer) {
      questions.push({
        id: questionId,
        number: questionNumber,
        page: pageNum,
        text: questionText,
        choices,
        correctAnswer,
        mostVoted,
        discussions: discussions.slice(0, 6),
      });
    }
  }

  process.stdout.write(`  Page ${pageNum}: ${cards.length} questions\n`);
}

// Deduplicate by question number (keep first occurrence)
const seen = new Set();
const unique = questions.filter(q => {
  if (seen.has(q.number)) return false;
  seen.add(q.number);
  return true;
});

const outDir = path.dirname(outputFile);
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

fs.writeFileSync(outputFile, JSON.stringify({ questions: unique }, null, 2));
console.log(`\nDone! Parsed ${unique.length} unique questions from ${files.length} files.`);
console.log(`Output: ${outputFile}`);
