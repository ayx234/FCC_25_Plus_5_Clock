/** @format */

import { useState, useEffect, useRef } from "react";

export default function App() {
	const [sessionTime, setSessionTime] = useState(25);
	const [breakTime, setBreakTime] = useState(5);
	const [sessionSeconds, setSessionSeconds] = useState(sessionTime * 60);
	const [breakSeconds, setBreakSeconds] = useState(breakTime * 60);
	const [mode, setMode] = useState("Session");
	const [play, setPlay] = useState(false);
	const ref = useRef(null);

	const remainingSessionMinutes =
		Math.floor(sessionSeconds / 60) < 10
			? "0" + Math.floor(sessionSeconds / 60)
			: Math.floor(sessionSeconds / 60);
	const remainingSessionSeconds =
		Math.floor(sessionSeconds - remainingSessionMinutes * 60) < 10
			? "0" + Math.floor(sessionSeconds - remainingSessionMinutes * 60)
			: Math.floor(sessionSeconds - remainingSessionMinutes * 60);
	const remainingBreakMinutes =
		Math.floor(breakSeconds / 60) < 10
			? "0" + Math.floor(breakSeconds / 60)
			: Math.floor(breakSeconds / 60);
	const remainingBreakSeconds =
		Math.floor(breakSeconds - remainingBreakMinutes * 60) < 10
			? "0" + Math.floor(breakSeconds - remainingBreakMinutes * 60)
			: Math.floor(breakSeconds - remainingBreakMinutes * 60);

	/* Event handlers */
	const handleIncrement = (stateTime, setStateTime, setStateSeconds) => {
		// setStateTime(stateTime => {
		// 	const newTime = Math.min(stateTime + 1, 60);
		// 	setStateSeconds(newTime * 60);
		// 	return newTime;
		// });
		/* the code above works functionally but fails fcc tests because of milliseconds
		 difference in values of stateTime and stateSeconds after settings them */
		if (stateTime < 60) {
			setStateTime(stateTime + 1);
			setStateSeconds(stateTime * 60 + 60);
		}
	};

	const handleDecrement = (stateTime, setStateTime, setStateSeconds) => {
		// setStateTime(stateTime => {
		// 	const newTime = Math.max(stateTime - 1, 1);
		// 	setStateSeconds(newTime * 60);
		// 	return newTime;
		// });
		/* the code above works functionally but fails fcc tests because of milliseconds
		 difference in values of stateTime and stateSeconds after settings them */
		if (stateTime > 1) {
			setStateTime(stateTime - 1);
			setStateSeconds(stateTime * 60 - 60);
		}
	};

	const handleReset = () => {
		setSessionTime(25);
		setBreakTime(5);
		setSessionSeconds(25 * 60);
		setBreakSeconds(5 * 60);
		setMode("Session");
		setPlay(false);
		ref.current.pause();
		ref.current.currentTime = 0;
	};

	/* Effects */
	// Session countdown
	useEffect(() => {
		let countDownTimeout;
		let switchModeTimeout;

		if (sessionSeconds === 0) {
			ref.current.currentTime = 0;
			ref.current.play();

			// Leave countdown at 0 for a second
			switchModeTimeout = setTimeout(() => {
				setSessionSeconds(sessionTime * 60);
				setMode("Break");
			}, 1000);
			return;
		}

		if (play && mode === "Session") {
			countDownTimeout = setTimeout(() => {
				setSessionSeconds(ss => Math.max(ss - 1, 0));
			}, 1000);
		}

		return () => {
			clearTimeout(countDownTimeout);
			clearTimeout(switchModeTimeout);
		};
	}, [play, mode, sessionSeconds, sessionTime]);

	// Break countdown
	useEffect(() => {
		let countDownTimeout;
		let switchModeTimeout;

		if (breakSeconds === 0) {
			ref.current.currentTime = 0;
			ref.current.play();

			// Leave countdown at 0 for a second
			switchModeTimeout = setTimeout(() => {
				setBreakSeconds(breakTime * 60);
				setMode("Session");
			}, 1000);
			return;
		}

		if (play && mode === "Break") {
			countDownTimeout = setTimeout(() => {
				setBreakSeconds(bs => Math.max(bs - 1, 0));
			}, 1000);
		}

		return () => {
			clearTimeout(countDownTimeout);
			clearTimeout(switchModeTimeout);
		};
	}, [play, mode, breakSeconds, breakTime]);

	return (
		<PageStructure>
			<div className="main-container bg-secondary w-50">
				<div className="break-container d-inline-block w-50 bg-danger">
					<label className="d-block" id="break-label">
						Break Length
					</label>
					<button
						className="btn"
						id="break-decrement"
						onClick={() =>
							handleDecrement(
								breakTime,
								setBreakTime,
								setBreakSeconds
							)
						}
						disabled={play}
					>
						<i class="bi bi-arrow-down-square fs-1"></i>
					</button>
					<span id="break-length">{breakTime}</span>
					<button
						id="break-increment"
						className="btn"
						onClick={() =>
							handleIncrement(
								breakTime,
								setBreakTime,
								setBreakSeconds
							)
						}
						disabled={play}
					>
						<i class="bi bi-arrow-up-square fs-1"></i>
					</button>
				</div>
				<div className="session-container d-inline-block w-50">
					<label className="d-block" id="session-label">
						Session Length
					</label>
					<button
						id="session-decrement"
						className="btn"
						onClick={() =>
							handleDecrement(
								sessionTime,
								setSessionTime,
								setSessionSeconds
							)
						}
						disabled={play}
					>
						<i class="bi bi-arrow-down-square fs-1"></i>
					</button>
					<span id="session-length">{sessionTime}</span>
					<button
						id="session-increment"
						className="btn"
						onClick={() =>
							handleIncrement(
								sessionTime,
								setSessionTime,
								setSessionSeconds
							)
						}
						disabled={play}
					>
						<i class="bi bi-arrow-up-square fs-1"></i>
					</button>
				</div>
				<div className="timer-container bg-info">
					<label className="d-block" id="timer-label">
						{mode}
					</label>
					<div id="time-left">
						{mode === "Session" &&
							`${remainingSessionMinutes}:${remainingSessionSeconds}`}
						{mode === "Break" &&
							`${remainingBreakMinutes}:${remainingBreakSeconds}`}
					</div>
					<button
						className="btn"
						id="start_stop"
						onClick={() => setPlay(!play)}
					>
						{play ? (
							<i class="bi bi-pause-btn fs-1"></i>
						) : (
							<i class="bi bi-play-btn fs-1"></i>
						)}
					</button>
					<button className="btn" id="reset" onClick={handleReset}>
						<i class="bi bi-rewind-btn fs-1"></i>
					</button>
				</div>
				<audio
					ref={ref}
					id="beep"
					preload="auto"
					src="https://cdn.freecodecamp.org/testable-projects-fcc/audio/BeepSound.wav"
				></audio>
			</div>
		</PageStructure>
	);
}

function PageStructure({ children }) {
	return (
		<div className="outer-container d-flex flex-column min-vh-100 min-vw-100 text-center fs-2">
			<h1 className="m-0 p-3">25 + 5 Clock</h1>
			<div className="inner-container flex-fill d-flex justify-content-center align-items-center">
				{children}
			</div>
		</div>
	);
}
