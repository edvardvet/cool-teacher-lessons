function addCourseLessons(grade, subject, definitions) {
  return definitions.map(([id, title, goal, intro, ...steps], index) => {
    catalog[id] = {
      type: "Урок", grade, subject, title, goal, intro, steps,
      dek: goal,
      previousLesson: definitions[index - 1]?.[0],
      nextLesson: definitions[index + 1]?.[0]
    };
    return id;
  });
}
