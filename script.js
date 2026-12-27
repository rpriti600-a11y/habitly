const STORAGE_KEY = 'habitly-habits';
const habitList = document.getElementById('habits-container');
const habitInput = document.getElementById('habitInput');
const habitMinutes = document.getElementById('habitMinutes');
const addHabitBtn = document.getElementById('addHabitBtn');
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const newQuoteBtn = document.getElementById('new-quote-btn');

function addDeleteButton(habitCard) {
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-habit-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', 'Delete habit');

    deleteBtn.addEventListener('click', function () {
        habitCard.remove();
        saveHabits();
    });

    habitCard.appendChild(deleteBtn);
}

function addStatusButton(habitCard, habit) {
    const statusLabel = document.createElement('label');
    statusLabel.className = 'status-habit-label';
    statusLabel.title = 'Tick if complete';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'status-habit-checkbox';
    checkbox.setAttribute('aria-label', 'Complete habit');
    checkbox.checked = habit.completed;

    const completionDate = document.createElement('span');
    completionDate.className = 'completion-date';
    completionDate.textContent = habit.completed && habit.completedDate
        ? ' ' + habit.completedDate
        : '';

    if (habit.completed) {
        habitCard.classList.add('habit-complete');
    }

    checkbox.addEventListener('change', function () {
        const isComplete = checkbox.checked;
        habitCard.classList.toggle('habit-complete', isComplete);
        habitCard.dataset.completed = String(isComplete);

        if (isComplete) {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            habit.completedDate = year + '-' + month + '-' + day;
            habitCard.dataset.completedDate = habit.completedDate;
            completionDate.textContent = ' ' + habit.completedDate;
        } else {
            habit.completedDate = '';
            habitCard.dataset.completedDate = '';
            completionDate.textContent = '';
        }

        habit.completed = isComplete;
        saveHabits();
    });

    statusLabel.appendChild(checkbox);
    statusLabel.appendChild(completionDate);
    habitCard.appendChild(statusLabel);
}

function createHabitCard(habit) {
    const habitCard = document.createElement('div');
    habitCard.className = 'stats-card';
    habitCard.dataset.id = habit.id;
    habitCard.dataset.name = habit.name;
    habitCard.dataset.minutes = String(habit.minutes);
    habitCard.dataset.completed = String(habit.completed);
    habitCard.dataset.completedDate = habit.completedDate || '';

    const heading = document.createElement('h3');
    const hasEmoji = /^[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u.test(habit.name);
    heading.textContent = hasEmoji
        ? habit.name
        : getHabitEmoji(habit.name) + ' ' + habit.name;

    const duration = document.createElement('p');
    duration.textContent = habit.minutes + ' Minutes Daily';

    habitCard.appendChild(heading);
    habitCard.appendChild(duration);
    addStatusButton(habitCard, habit);
    addDeleteButton(habitCard);
    habitList.appendChild(habitCard);
}

function getHabitEmoji(habitName) {
    const name = habitName.toLowerCase();
    const emojiRules = [
        [['read', 'book'], '📖'],
        [['exercise', 'workout', 'gym', 'run', 'walk'], '🏃'],
        [['meditat', 'yoga'], '🧘'],
        [['code', 'program', 'developer'], '💻'],
        [['journal', 'write', 'diary'], '📓'],
        [['water', 'drink', 'hydrate'], '💧'],
        [['sleep', 'nap', 'rest'], '😴'],
        [['study', 'learn', 'school'], '📚'],
        [['music', 'guitar', 'sing'], '🎵'],
        [['food', 'cook', 'eat', 'meal'], '🍎'],
        [['clean', 'laundry', 'wash'], '🧹'],
        [['medicin', 'health', 'vitamin'], '💊']
    ];

    for (const [keywords, emoji] of emojiRules) {
        if (keywords.some(function (keyword) {
            return name.includes(keyword);
        })) {
            return emoji;
        }
    }

    return '📌';
}

function getStoredHabits() {
    const storedHabits = localStorage.getItem(STORAGE_KEY);
    return storedHabits ? JSON.parse(storedHabits) : [];
}

function saveHabits() {
    const cards = habitList.querySelectorAll('.stats-card');

    const habitsToSave = Array.from(cards).map(function (habitCard) {
        return {
            id: Number(habitCard.dataset.id),
            name: habitCard.dataset.name,
            minutes: Number(habitCard.dataset.minutes),
            completed: habitCard.dataset.completed === 'true',
            completedDate: habitCard.dataset.completedDate || ''
        };
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(habitsToSave));
}

addHabitBtn.addEventListener('click', function () {
    const habitName = habitInput.value.trim();
    const minutes = habitMinutes.value.trim();

    if (habitName === '') {
        alert('please enter a habit!');
        return;
    }

    if (minutes === '' || Number(minutes) <= 0) {
        alert('please enter valid minutes!');
        return;
    }

    const newHabit = {
        id: Date.now(),
        name: habitName,
        minutes: Number(minutes),
        completed: false,
        completedDate: ''
    };

    createHabitCard(newHabit);
    saveHabits();
    habitInput.value = '';
    habitMinutes.value = '';
});

getStoredHabits().forEach(function (habit) {
    createHabitCard(habit);
});

const existingHabitCards = document.querySelectorAll('#about > .stats-card');
existingHabitCards.forEach(function (habitCard) {
    addStatusButton(habitCard, {
        completed: false,
        completedDate: ''
    });
    addDeleteButton(habitCard);
});

function getTodayKey() {
    const today = new Date();
    return today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');
}

function showQuote(quote) {
    quoteText.textContent = '"' + quote.text + '"';
    quoteAuthor.textContent = '— ' + quote.author;
}

async function fetchQuote() {
    const response = await fetch('https://dummyjson.com/quotes/random');
    if (!response.ok) {
        throw new Error('Quote request failed');
    }

    const quoteData = await response.json();
    if (!quoteData.quote) {
        throw new Error('Invalid quote response');
    }

    return {
        date: getTodayKey(),
        text: quoteData.quote,
        author: quoteData.author || 'Unknown'
    };
}

async function loadDailyQuote() {
    const dateKey = getTodayKey();
    const cachedQuote = JSON.parse(localStorage.getItem('habitly-daily-quote') || 'null');

    if (cachedQuote && cachedQuote.date === dateKey) {
        showQuote(cachedQuote);
        return;
    }

    try {
        const quote = await fetchQuote();
        localStorage.setItem('habitly-daily-quote', JSON.stringify(quote));
        showQuote(quote);
    } catch (error) {
        quoteText.textContent = 'Could not load a quote. Please try again.';
        quoteAuthor.textContent = '';
    }
}

async function loadNewQuote() {
    newQuoteBtn.disabled = true;
    newQuoteBtn.textContent = 'Loading...';

    try {
        const quote = await fetchQuote();
        localStorage.setItem('habitly-daily-quote', JSON.stringify(quote));
        showQuote(quote);
    } catch (error) {
        quoteText.textContent = 'Could not load a new quote. Please try again.';
        quoteAuthor.textContent = '';
    } finally {
        newQuoteBtn.disabled = false;
        newQuoteBtn.textContent = 'New Quote';
    }
}

newQuoteBtn.addEventListener('click', loadNewQuote);

loadDailyQuote();
