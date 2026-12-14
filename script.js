
/* ========================================
   1. SPLINE RUNTIME
======================================== */

const splineRuntimePromise = import(
    'https://unpkg.com/@splinetool/runtime/build/runtime.js'
).catch(error => {
    console.error('[Spline] Runtime could not load:', error);
    return null;
});


/* ========================================
   2. 3D CALCULATOR
======================================== */

(async () => {
    const splineRuntime = await splineRuntimePromise;
    if (!splineRuntime) return;

    const { Application } = splineRuntime;
    const calculatorCanvas = document.getElementById('canvas3d');

    if (!calculatorCanvas) return;

    calculatorCanvas.addEventListener('wheel', event => {
        event.stopPropagation();
    }, {
        capture: true,
        passive: true
    });

    const calculatorApp = new Application(calculatorCanvas, {
        htmlContentMode: 'inline'
    });

    const digits = {
        keycapZero: '0',
        keycapOne: '1',
        keycapTwo: '2',
        keycapThree: '3',
        keycapFour: '4',
        keycapFive: '5',
        keycapSix: '6',
        keycapSeven: '7',
        keycapEight: '8',
        keycapNine: '9'
    };

    const ops = {
        keycapPlus: '+',
        keycapMinus: '-',
        keycapX: '*',
        keycapDivided: '/'
    };

    let cur = '0';
    let accum = null;
    let op = null;
    let fresh = true;

    const show = () => {
        calculatorApp.setVariable('display', cur);
    };

    const compute = () => {
        const b = parseFloat(cur);

        const r = op === '+' ? accum + b :
                  op === '-' ? accum - b :
                  op === '*' ? accum * b :
                  accum / b;

        cur = String(+r.toFixed(10));
    };

    function calc(raw) {
        const name = raw.replace(/^label/, 'keycap');

        if (name in digits) {
            cur = fresh || cur === '0'
                ? digits[name]
                : cur + digits[name];

            fresh = false;

        } else if (name === 'keycapDouble') {
            if (!fresh && cur !== '0') cur += '00';

        } else if (name === 'keycapPeriod') {
            if (fresh) {
                cur = '0.';
                fresh = false;
            } else if (!cur.includes('.')) {
                cur += '.';
            }

        } else if (name in ops) {
            if (op && !fresh) compute();

            accum = parseFloat(cur);
            op = ops[name];
            fresh = true;

        } else if (name === 'keycapEqual') {
            if (op) {
                compute();
                op = null;
            }

            fresh = true;

        } else if (name === 'keycapAC') {
            cur = '0';
            accum = null;
            op = null;
            fresh = true;

        } else if (name === 'keycapCE') {
            cur = '0';
            fresh = true;

        } else if (name === 'keycapArrow') {
            cur = cur.length > 1
                ? cur.slice(0, -1)
                : '0';

        } else if (name === 'keycapPercent') {
            cur = String(parseFloat(cur) / 100);
            fresh = true;

        } else if (name === 'keycapSquared') {
            cur = String(+Math.sqrt(parseFloat(cur)).toFixed(10));
            fresh = true;
        }

        show();
    }

    calculatorApp.load(
        'https://prod.spline.design/djsOjkAVg2L9Idj0/scene.splinecode'
    ).then(() => {
        show();

        calculatorApp.addEventListener('mouseDown', event => {
            if (event.target && event.target.name) {
                calc(event.target.name);
            }
        });

    }).catch(error => {
        console.error('[Calculator] Could not load Spline scene:', error);
    });

})();


/* ========================================
   3. CONTACT FORM VALIDATION
======================================== */

const MIN_MESSAGE_LENGTH = 20;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const form = document.querySelector('#contactform');

if (form) {
    const feedback = document.querySelector('#feedback');
    const nameInput = document.querySelector('#name');
    const emailInput = document.querySelector('#email');
    const messageInput = document.querySelector('#message');
    const counter = document.querySelector('#counter');

    function showFeedback(text, type) {
        if (!feedback) return;

        feedback.textContent = text;
        feedback.classList.remove('error', 'success');
        feedback.classList.add(type);
    }

    function getError(name, email, message) {
        if (name === '') {
            return {
                text: 'Please enter your name.',
                field: nameInput
            };
        }

        if (email === '') {
            return {
                text: 'Please enter your email.',
                field: emailInput
            };
        }

        if (!EMAIL_PATTERN.test(email)) {
            return {
                text: 'Please enter an email address in a valid format.',
                field: emailInput
            };
        }

        if (message.length < MIN_MESSAGE_LENGTH) {
            return {
                text: `Please write at least ${MIN_MESSAGE_LENGTH} characters (you have ${message.length}).`,
                field: messageInput
            };
        }

        return null;
    }

    if (messageInput && counter) {
        messageInput.addEventListener('input', () => {
            counter.textContent =
                `${messageInput.value.trim().length} characters entered`;
        });
    }

    form.addEventListener('submit', event => {
        event.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();

        const error = getError(name, email, message);

        if (error) {
            showFeedback(error.text, 'error');
            if (error.field) error.field.focus();
            return;
        }

        showFeedback(
            `Thanks, ${name}! Your form passed validation.`,
            'success'
        );

        form.reset();

        if (counter) {
            counter.textContent = '0 characters entered';
        }
    });
}


/* ========================================
   4. LOCAL MUSIC WIDGET
======================================== */

const MUSIC_TRACKS = [
    { title: 'Rolling Stone', artist: 'The Weeknd', file: 'music/Rolling Stone - The Weeknd.mp3' },
    { title: 'Thin Flesh', artist: 'TRAITRS', file: 'music/Thin Flesh - TRAITRS.mp3' },
    { title: '3am', artist: 'Passengers Unknown', file: 'music/3am - Passengers Unknown.mp3' },
    { title: 'Be Quiet and Drive (Far Away)', artist: 'Deftones', file: 'music/Be Quiet and Drive (Far Away) - Deftones.mp3' },
    { title: 'Red Flags and Long Nights', artist: 'She Wants Revenge', file: 'music/Red Flags And Long Nights - She Wants Revenge.mp3' },
    { title: 'In for It', artist: 'Tory Lanez, RL Grime', file: 'music/In For It - Tory Lanez, RL Grime.mp3' },
    { title: 'The Color Violet', artist: 'Tory Lanez', file: 'music/The Color Violet - Tory Lanez.mp3' },
    { title: 'Tell Me', artist: 'Bobby V.', file: 'music/Tell Me - Bobby V..mp3' },
    { title: 'Saturn (Live)', artist: 'SZA', file: 'music/Saturn - Live - SZA.mp3' },
    { title: 'Gasoline', artist: 'The Weeknd', file: 'music/Gasoline - The Weeknd.mp3' },
    { title: 'Every Night', artist: 'Zeke Pujols', file: 'music/Every Night - Zeke Pujols.mp3' },
    { title: 'Been Some Time (Need U)', artist: 'Avara', file: 'music/been some time (need u) - Avara.mp3' },
    { title: 'Light It', artist: 'Avara, REHMA', file: 'music/LIGHT IT - Avara, REHMA.mp3' },
    { title: 'Butterfly Baby', artist: 'Avara, Calla Morgan', file: 'music/butterfly baby - Avara, Calla Morgan.mp3' },
    { title: 'TALK', artist: 'RagerClub', file: 'music/TALK - RagerClub.mp3' },
    { title: 'Gallowdance', artist: 'Lebanon Hanover', file: 'music/Gallowdance - Lebanon Hanover.mp3' },
    { title: 'Amphetamine Logic', artist: 'Sisters of Mercy', file: 'music/Amphetamine Logic - Sisters of Mercy.mp3' },
    { title: 'Sweetest Chill', artist: 'Siouxsie and the Banshees', file: 'music/Sweetest Chill - Siouxsie and the Banshees.mp3' },
    { title: 'Left Aside', artist: 'Lllyric_', file: 'music/Left Aside - Lllyric_.mp3' },
    { title: 'My Own Summer (Shove It)', artist: 'Deftones', file: 'music/My Own Summer (Shove It) - Deftones.mp3' },
    { title: 'Is It Really You?', artist: 'Loathe', file: 'music/Is It Really You_ - Loathe.mp3' },
    { title: 'How are you', artist: 'Passengers Unknown', file: 'music/How are you - Passengers Unknown.mp3' },
    { title: 'Houston Old Head', artist: 'A$AP Rocky', file: 'music/Houston Old Head - A$AP Rocky.mp3' },
    { title: 'Ламбада', artist: 'T-Fest, Скриптонит', file: 'music/#U041b#U0430#U043c#U0431#U0430#U0434#U0430 - T-Fest, Skryptonite.mp3' },
    { title: 'Linda Claire', artist: 'Fleshwater', file: 'music/Linda Claire - Fleshwater.mp3' },
    { title: 'No Sense', artist: 'Justin Bieber, Travis Scott', file: 'music/No Sense - Justin Bieber, Travis Scott.mp3' },
    { title: 'Piña Colada', artist: 'Shevya', file: 'music/Pi#U00f1a Colada - Shevya.mp3' }
];

const musicPlayer = document.getElementById('music-player');

if (musicPlayer) {
    const musicToggle = document.getElementById('music-toggle');
    const musicToggleTrack = document.getElementById('music-toggle-track');
    const musicTitle = document.getElementById('music-track-title');
    const musicArtist = document.getElementById('music-track-artist');
    const musicCount = document.getElementById('music-track-count');
    const musicProgress = document.getElementById('music-progress');
    const musicCurrentTime = document.getElementById('music-current-time');
    const musicDuration = document.getElementById('music-duration');
    const musicPlayButton = document.getElementById('music-play');
    const musicPrevButton = document.getElementById('music-prev');
    const musicNextButton = document.getElementById('music-next');
    const musicStatus = document.getElementById('music-status');
    const musicPlaylistToggle = document.getElementById('music-playlist-toggle');
    const musicTrackList = document.getElementById('music-track-list');

    const requiredElements = [
        musicToggle,
        musicToggleTrack,
        musicTitle,
        musicArtist,
        musicCount,
        musicProgress,
        musicCurrentTime,
        musicDuration,
        musicPlayButton,
        musicPrevButton,
        musicNextButton,
        musicStatus,
        musicPlaylistToggle,
        musicTrackList
    ];

    if (requiredElements.every(Boolean)) {
        const audio = new Audio();

        audio.preload = 'metadata';
        audio.volume = 0.8;

        let currentTrack = 0;
        let isPlaying = false;
        let playlistBuilt = false;
        let isSeeking = false;

        const formatTime = value => {
            const seconds = Math.max(
                0,
                Math.floor(Number(value) || 0)
            );

            return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
        };

        function updateProgress() {
            const duration = Number.isFinite(audio.duration)
                ? audio.duration
                : 0;

            const current = Number.isFinite(audio.currentTime)
                ? audio.currentTime
                : 0;

            if (!isSeeking) {
                musicProgress.value = duration
                    ? (current / duration) * 100
                    : 0;
            }

            musicCurrentTime.textContent = formatTime(current);
            musicDuration.textContent = formatTime(duration);
        }

        function highlightCurrentTrack() {
            [...musicTrackList.children].forEach((button, index) => {
                button.classList.toggle(
                    'is-current',
                    index === currentTrack
                );
            });
        }

        function updateDisplay() {
            const track = MUSIC_TRACKS[currentTrack];

            musicTitle.textContent = track.title;
            musicArtist.textContent = track.artist;
            musicCount.textContent =
                `${currentTrack + 1}/${MUSIC_TRACKS.length}`;

            musicToggleTrack.textContent =
                isPlaying ? 'PLAYING' : 'PAUSED';

            musicPlayButton.textContent =
                isPlaying ? 'Ⅱ' : '▶';

            musicPlayButton.setAttribute(
                'aria-label',
                isPlaying ? 'Pause' : 'Play'
            );

            musicPlayButton.setAttribute(
                'aria-pressed',
                String(isPlaying)
            );

            musicStatus.textContent =
                isPlaying ? 'NOW PLAYING' : 'READY';

            updateProgress();
            highlightCurrentTrack();
        }

        function buildPlaylist() {
            if (playlistBuilt) return;

            playlistBuilt = true;
            musicTrackList.replaceChildren();

            MUSIC_TRACKS.forEach((track, index) => {
                const button = document.createElement('button');

                button.type = 'button';
                button.className = 'music-track';

                button.textContent =
                    `${String(index + 1).padStart(2, '0')}  ${track.title} — ${track.artist}`;

                button.addEventListener('click', () => {
                    playTrack(index, true);
                });

                musicTrackList.appendChild(button);
            });

            highlightCurrentTrack();
        }

        async function playTrack(index, autoplay = true) {
            currentTrack =
                (index + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;

            const track = MUSIC_TRACKS[currentTrack];

            audio.pause();

            const encodedMusicPath = track.file
                .split('/')
                .map(part => encodeURIComponent(part))
                .join('/');

            audio.src = new URL(
                encodedMusicPath,
                document.baseURI
            ).href;

            audio.load();

            musicProgress.value = 0;
            musicCurrentTime.textContent = '0:00';
            musicDuration.textContent = '0:00';

            isPlaying = false;
            updateDisplay();

            if (!autoplay) return;

            try {
                await audio.play();
            } catch (error) {
                console.error(
                    '[Music] Could not play MP3:',
                    track.file,
                    error
                );

                musicStatus.textContent = 'UNABLE TO PLAY';
            }
        }

        async function togglePlayback() {
            if (!audio.src) {
                await playTrack(currentTrack, true);

            } else if (audio.paused) {
                try {
                    await audio.play();
                } catch (error) {
                    console.error('[Music] Playback failed:', error);
                    musicStatus.textContent = 'UNABLE TO PLAY';
                }

            } else {
                audio.pause();
            }
        }

        function nextTrack() {
            playTrack(currentTrack + 1, true);
        }

        function previousTrack() {
            if (audio.currentTime > 3) {
                audio.currentTime = 0;
                updateProgress();
            } else {
                playTrack(currentTrack - 1, true);
            }
        }

        musicToggle.addEventListener('click', () => {
            const open = musicPlayer.classList.toggle('is-open');

            musicToggle.setAttribute(
                'aria-expanded',
                String(open)
            );
        });

        musicPlayButton.addEventListener('click', togglePlayback);
        musicPrevButton.addEventListener('click', previousTrack);
        musicNextButton.addEventListener('click', nextTrack);

        musicPlaylistToggle.addEventListener('click', () => {
            buildPlaylist();

            const open = musicTrackList.classList.toggle('is-open');

            musicPlaylistToggle.setAttribute(
                'aria-expanded',
                String(open)
            );
        });

        musicProgress.addEventListener('input', () => {
            isSeeking = true;

            const duration = Number.isFinite(audio.duration)
                ? audio.duration
                : 0;

            musicCurrentTime.textContent = formatTime(
                duration * Number(musicProgress.value) / 100
            );
        });

        musicProgress.addEventListener('change', () => {
            const duration = Number.isFinite(audio.duration)
                ? audio.duration
                : 0;

            if (duration) {
                audio.currentTime =
                    duration * Number(musicProgress.value) / 100;
            }

            isSeeking = false;
            updateProgress();
        });

        audio.addEventListener('play', () => {
            isPlaying = true;
            updateDisplay();
        });

        audio.addEventListener('pause', () => {
            isPlaying = false;
            updateDisplay();
        });

        audio.addEventListener('loadedmetadata', updateDisplay);
        audio.addEventListener('durationchange', updateProgress);
        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', nextTrack);

        audio.addEventListener('error', () => {
            isPlaying = false;
            updateDisplay();

            musicStatus.textContent = 'MP3 NOT FOUND';

            console.error(
                '[Music] MP3 failed to load:',
                audio.currentSrc,
                audio.error
            );
        });

        window.musicPlayer = {
            audio,
            play: togglePlayback,
            pause: () => audio.pause(),
            next: nextTrack,
            previous: previousTrack,
            select: index => playTrack(index, true)
        };

        buildPlaylist();
        playTrack(0, false);

    } else {
        console.error(
            '[Music] Some required widget elements are missing.'
        );
    }
}
