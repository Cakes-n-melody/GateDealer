export function generateMathToll(tier) {
  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randomString() {
    const length = randomInt(5, 10);
    const characters = 'abcdefghijklmnopqrstuvwxyz';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters[randomInt(0, characters.length - 1)];
    }
    return result;
  }

  function factorial(n) {
    if (n === 0 || n === 1) {
      return 1;
    }
    let product = 1;
    for (let i = 2; i <= n; i++) {
      product *= i;
    }
    return product;
  }

  function fibonacci(n) {
    if (n <= 0) return 0;
    if (n === 1) return 1;
    let a = 0,
      b = 1;
    for (let i = 2; i <= n; i++) {
      const temp = a + b;
      a = b;
      b = temp;
    }
    return b;
  }

  function countArrangements(str, targetChar) {
    const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));

    const counts = {};
    for (const char of str) {
      counts[char] = (counts[char] || 0) + 1;
    }

    const N = str.length;
    const k = counts[targetChar] || 0;
    if (k === 0) return 0;

    let numerator = factorial(N - k + 1);

    let denominator = 1;
    for (const [char, count] of Object.entries(counts)) {
      if (char !== targetChar) {
        denominator *= factorial(count);
      }
    }

    return numerator / denominator;
  }

  const categories = [
    'Modular Arithmetic',
    'Combinatorics',
    'Sequences',
    'Algebra',
  ];
  const random = randomInt(0, categories.length - 1);
  const category = categories[random];

  const a = randomInt(1, 10);
  const b = randomInt(1, 10);
  const m = randomInt(2, 7);
  const string = randomString();
  if (category === 'Modular Arithmetic') {
    if (tier === 1) {
      return {
        category: category,
        question: `What is the remainder when ${a} + ${b} is divided by ${m}?`,
        answer: (a + b) % m,
      };
    } else if (tier === 2) {
      return {
        category: category,
        question: `What is the remainder when ${a} * ${b} is divided by ${m}?`,
        answer: (a * b) % m,
      };
    } else if (tier >= 3) {
      return {
        category: category,
        question: `What is the remainder when ${a}^${b} is divided by ${m}?`,
        answer: a ** b % m,
      };
    }
  } else if (category === 'Combinatorics') {
    if (tier === 1) {
      return {
        category: category,
        question: `If you have ${Math.max(a, b)} objects, how many ways can you arrange ${Math.min(a, b)} of them?`,
        answer: Math.round(
          factorial(Math.max(a, b)) /
            factorial(Math.max(a, b) - Math.min(a, b)),
        ),
      };
    } else if (tier === 2) {
      return {
        category: category,
        question: `If you have ${Math.max(a, b)} objects, how many ways can you choose ${Math.min(a, b)} of them?`,
        answer: Math.round(
          factorial(Math.max(a, b)) /
            (factorial(Math.min(a, b)) *
              factorial(Math.max(a, b) - Math.min(a, b))),
        ),
      };
    } else if (tier >= 3) {
      const ran = randomInt(1, 3);
      return {
        category: category,
        question: `If you have a string ${string}, In how many ways can you arrange all the letters of the string making sure that all ${string.charAt(randomInt(0, string.length - 1))} are always together?`,
        answer: countArrangements(string, string.charAt(ran)),
      };
    }
  } else if (category === 'Sequences') {
    if (tier === 1) {
      return {
        category: category,
        question: `What is the ${a}th term of the arithmetic sequence with first term ${b} and common difference ${m}?`,
        answer: b + (a - 1) * m,
      };
    } else if (tier === 2) {
      return {
        category: category,
        question: `What is the ${a}th term of the geometric sequence with first term ${b} and common ratio ${m}?`,
        answer: b * m ** (a - 1),
      };
    } else if (tier >= 3) {
      const ran = randomInt(0, 1);
      return {
        category: category,
        question:
          ran === 0
            ? `What is the ${a}th term of the Fibonacci sequence?`
            : `Give the value of pi till the ${a}th term`,
        answer: ran === 0 ? fibonacci(a) : Math.PI.toFixed(a),
      };
    }
  } else if (category === 'Algebra') {
    const c = randomInt(1, 10);
    const d = randomInt(1, 10);
    const e = randomInt(1, 10);
    const f = randomInt(1, 10);
    if (tier === 1) {
      return {
        category: category,
        question: `What is the value of ${a}x + ${b} = ${c}?`,
        answer: Math.round((c - b) / a),
      };
    } else if (tier === 2) {
      return {
        category: category,
        question: `What is the difference between the roots of the quadratic equation ${a}x^2 + ${b}x + ${c} = 0?`,
        answer:
          b ** 2 - 4 * a * c > 0
            ? Math.abs(
                Math.round((-b + Math.sqrt(b ** 2 - 4 * a * c)) / (2 * a)) -
                  Math.round((-b - Math.sqrt(b ** 2 - 4 * a * c)) / (2 * a)),
              )
            : 'no real roots',
      };
    } else if (tier >= 3) {
      return {
        category: category,
        question: `What is the solution to x^2 + y^2 of the system of equations: ${a}x + ${b}y = ${c} and ${d}x + ${e}y = ${f}?`,
        answer:
          Math.round((c * e - b * f) / (a * e - b * d)) ** 2 +
          Math.round((a * f - c * d) / (a * e - b * d)) ** 2,
      };
    }
  }
}
