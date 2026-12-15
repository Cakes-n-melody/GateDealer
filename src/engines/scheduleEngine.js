export function getCurrentMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export let blocks = [
  {
    name: 'SCHOOL',
    startMinutes: 480,
    endMinutes: 780,
    daysOfTheWeek: [1, 2, 3, 4, 5, 6],
    canSkip: true,
  },
  {
    name: 'COACHING (Weekdays)',
    startMinutes: 960,
    endMinutes:
      new Date().toDateString().startsWith('Mon') ||
      new Date().toDateString().startsWith('Wed') ||
      new Date().toDateString().startsWith('Fri')
        ? 1320
        : 1080,
    daysOfTheWeek: [1, 2, 3, 4, 5, 6],
    canSkip: false,
  },
  {
    name: 'COACHING (Sunday)',
    startMinutes: 420,
    endMinutes: 720,
    daysOfTheWeek: [0],
    canSkip: false,
  },
];

export function getGapStatus(currentMinutes, blocks, skippedBlockToday = []) {
  const sortedBlocks = [...blocks].sort(
    (a, b) => a.startMinutes - b.startMinutes,
  );

  const day = new Date().getDay();
  const filteredBlocks = sortedBlocks.filter((block) =>
    block.daysOfTheWeek.includes(day),
  );

  for (const block of filteredBlocks) {
    if (block.canSkip === true && skippedBlockToday.includes(block.name)) {
      continue;
    } else {
      if (currentMinutes < block.startMinutes) {
        return {
          status: 'FREE',
          minutesLeft: block.startMinutes - currentMinutes,
          nextEvent: block.name,
          canSkip: block.canSkip,
        };
      } else if (currentMinutes < block.endMinutes) {
        return {
          status: 'OCCUPIED',
          minutesLeft: block.endMinutes - currentMinutes,
          currentEvent: block.name,
          canSkip: block.canSkip,
        };
      }
    }
  }
  return {
    status: 'FREE',
    minutesLeft: 1440 - currentMinutes,
    nextEvent: 'BEDTIME',
    canSkip: false,
  };
}

export let activities = [
  { title: 'Guitar Chord Drill', minTime: 30, energy: 'OKAY', weight: 3 },
  { title: 'Quick Face Sketch', minTime: 10, energy: 'FRIED', weight: 2 },
  {
    title: 'Algorithmic Math Problem',
    minTime: 45,
    energy: 'SHARP',
    weight: 3,
  },
  { title: 'Doodle & Music Listen', minTime: 15, energy: 'FRIED', weight: 1 },
];

export function dealActivityCard(minutesLeft, userEnergy, activities) {
  let filtered = [];
  let totalWeight = 0;
  for (const activity of activities) {
    if (activity.minTime <= minutesLeft && activity.energy === userEnergy) {
      filtered.push(activity);
    }
    totalWeight += activity.weight;
  }

  let roll = Math.floor(Math.random() * totalWeight);

  for (const activity of filtered) {
    roll -= activity.weight;
    if (roll < 0) {
      return activity;
    }
  }

  if (filtered.length === 0) {
    return {
      title: 'No suitable activity found',
      minTime: 0,
      energy: 'N/A',
      weight: 0,
    };
  }
  return filtered[Math.floor(Math.random() * filtered.length)];
}
