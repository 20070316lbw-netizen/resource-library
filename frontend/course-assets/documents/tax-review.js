const taxReview = (() => {
  const {lessons, groups} = taxQuestionBank;
  const escape = value => String(value).replace(/[&<>"']/g, character =>
    ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[character]);
  const compact = value => String(value ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const chapterByGroup = [[0, 12, 13], [1], [2], [3], [4], [5, 6, 7, 8, 9, 10, 11, 12, 13]];
  const optionLine = /(?:^|\s|[。；;])A[.、]\s*(.+?)(?:\s|[。；;])*B[.、]\s*(.+?)(?:\s|[。；;])*C[.、]\s*(.+?)(?:\s|[。；;])*D[.、]\s*(.+)$/;

  function parseChoice(question) {
    const lines = (question.prompt || "").split("\n");
    const line = lines.findIndex(value => optionLine.test(value.normalize("NFKC")));
    const correct = question.reference?.normalize("NFKC").match(/(?:参考答案|答案(?:与(?:思辨|学科迁移))?)[：:]\s*([A-D])(?=$|[。.;；！!：:\s（(])/);
    if (line < 0 || !correct) return null;
    const content = lines[line].normalize("NFKC");
    const match = content.match(optionLine);
    lines[line] = content.slice(0, match.index).trim().replace(/^·$/, "");
    return {choices: match.slice(1), prompt: lines.filter(Boolean).join("\n"), correct: correct[1]};
  }

  const topics = taxStudyPoints.map((points, chapter) => [
    ...points.map(([title, tags, , body], index) => ({
      title, body, terms: [title, ...tags.split("|")].map(compact), key: `s${chapter}-${index}`, curated: true
    })),
    ...taxPdfTopics[chapter].map(([title, , , , body], index) => ({
      title, body, terms: [compact(title)], key: `p${chapter}-${index}`
    }))
  ]);
  const practice = lessons.flatMap(lesson =>
    lesson.questions.slice(0, 3).flatMap((items, kind) => items.filter(question => question.prompt && question.reference && (kind !== 2 || parseChoice(question))))
      .map(question => ({lesson, question, choice: Boolean(parseChoice(question))}))
  );
  const relevantWords = text => {
    const normalized = compact(text);
    return new Set(Array.from({length: Math.max(0, normalized.length - 2)}, (_, index) => normalized.slice(index, index + 3)));
  };

  function recommendations(item, lesson, group = lesson?.group ?? 0) {
    const main = compact([item.title, item.prompt, ...(item.pairs || []).flat(), ...(item.steps || [])].join(" "));
    const context = compact([lesson?.topic, item.reference].join(" "));
    const chapters = chapterByGroup[group];
    const points = topics.flatMap((items, chapter) => items.map(topic => ({topic, chapter}))).map(({topic, chapter}) => {
      const score = Math.max(...topic.terms.filter(term => term.length >= 2).map(term =>
        (main.includes(term) ? 4 * term.length : 0) + (context.includes(term) ? term.length : 0)), 0);
      return {topic, chapter, score: score ? score + (topic.curated ? 2 : 0) + (chapters.includes(chapter) ? 3 : 0) : 0};
    }).filter(entry => entry.score > 0).sort((a, b) => b.score - a.score);
    const {topic: best, chapter: relevantChapter} = points[0] || {topic: topics[chapters[0]][0], chapter: chapters[0]};
    const terms = best.terms.filter(term => term.length >= 3);
    const words = relevantWords([item.title, item.prompt].join(" "));
    const candidates = practice.filter(entry => (entry.lesson.group === group || chapterByGroup[entry.lesson.group].includes(relevantChapter)) &&
      compact(entry.question.title) !== compact(item.title)).map(entry => {
      const title = compact(entry.question.title);
      const body = compact(entry.question.prompt);
      const overlap = [...relevantWords(title)].filter(word => words.has(word)).length;
      const matches = terms.reduce((sum, term) => sum + (title.includes(term) ? 3 * term.length : body.includes(term) ? term.length : 0), 0);
      return {...entry, score: overlap * 3 + matches + (entry.lesson.number === lesson?.number ? 1 : 0) + (entry.lesson.group === group ? 1 : 0)};
    }).sort((a, b) => b.score - a.score || Number(b.choice) - Number(a.choice));
    const seen = new Set();
    const related = candidates.filter(({question}) => {
      const key = compact(question.title);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 2);
    const excerpt = best.body.split("\n").find(line => line.trim().length >= 18) || best.body;

    return `<aside class="review-panel"><h4>复习这个知识点</h4>
      <a href="tax-knowledge.html#topic=${best.key}" target="_blank" rel="noopener">${escape(best.title)} · 打开知识星图 ↗</a>
      <p class="review-excerpt">${escape(excerpt)}</p>
      <h4>再练相关题目</h4><ul>${related.map(({lesson, question, choice}) => {
        const query = new URLSearchParams({layer: choice ? "foundation" : "discussion", lesson: lesson.number, question: question.title});
        return `<li><a href="tax-question-bank.html#${query}" target="_blank" rel="noopener">第 ${lesson.number} 课 · ${escape(question.title)} ↗</a></li>`;
      }).join("")}</ul></aside>`;
  }

  return {escape, parseChoice, recommendations};
})();
