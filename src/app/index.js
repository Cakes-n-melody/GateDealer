const now = new Date();

function getGapStatus(currentMinutes, blocks, skippedSchoolToday) {
  for (const block of blocks) {
    if (block.canSkip === true && skippedSchoolToday) {
      continue;
    } else {
      if (currentMinutes < block.startMinutes) {
        return {
          status: 'FREE',
          minutesLeft: block.startMinutes - currentMinutes,
          nextEvent: block.name,
        };
      } else if (currentMinutes < block.endMinutes) {
        return {
          status: 'OCCUPIED',
          minutesLeft: block.endMinutes - currentMinutes,
          currentEvent: block.name,
        };
      }
    }
  }
  return {
    status: 'FREE',
    minutesLeft: 1440 - currentMinutes,
    nextEvent: 'BEDTIME',
  };
}

/*const blocks = {
  school: { name: 'school', startMinutes: 480, endMinutes: 720, canSkip: true },
  coaching: {
    name: 'coaching',
    startMinutes: 960,
    endMinutes: 1320,
    canSkip: false,
  },
};

const currentMinutes = now.getHours() * 60 + now.getMinutes();
const skippedSchoolToday = false;

const gapStatus = getGapStatus(
  currentMinutes,
  Object.values(blocks),
  skippedSchoolToday,
);

console.log(gapStatus);
*/
