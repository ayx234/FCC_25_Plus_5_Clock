/** @format */

import { useState, useEffect, useRef } from "react";

// Helper to format minutes and seconds as "MM:SS"
function formatTime(seconds) {
	const mins = Math.floor(seconds / 60);
	const secs = seconds % 60;
	return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export default function App() {
	const [sessionLength, setSessionLength] = useState(25);
	const [breakLength, setBreakLength] = useState(5);
	const [sessionSeconds, setSessionSeconds] = useState(sessionLength * 60);
	const [breakSeconds, setBreakSeconds] = useState(breakLength * 60);
	const [mode, setMode] = useState("Session");
	const [isRunning, setIsRunning] = useState(false);
	const audioRef = useRef(null);

	const sessionTimeDisplay = formatTime(sessionSeconds);
	const breakTimeDisplay = formatTime(breakSeconds);

	const handleIncrement = (length, setLength, setSeconds) => {
		// setLength(stateTime => {
		// 	const newTime = Math.min(stateTime + 1, 60);
		// 	setSeconds(newTime * 60);
		// 	return newTime;
		// });
		/* the code above works functionally but fails fcc tests because of milliseconds
		 difference in values of stateTime and stateSeconds after settings them */
		if (length < 60) {
			const newLength = length + 1;
			setLength(newLength);
			setSeconds(newLength * 60);
		}
	};

	const handleDecrement = (length, setLength, setSeconds) => {
		// setLength(stateTime => {
		// 	const newTime = Math.max(stateTime - 1, 1);
		// 	setSeconds(newTime * 60);
		// 	return newTime;
		// });
		/* the code above works functionally but fails fcc tests because of milliseconds
		 difference in values of stateTime and stateSeconds after settings them */
		if (length > 1) {
			const newLength = length - 1;
			setLength(newLength);
			setSeconds(newLength * 60);
		}
	};

	const handleReset = () => {
		setSessionLength(25);
		setBreakLength(5);
		setSessionSeconds(25 * 60);
		setBreakSeconds(5 * 60);
		setMode("Session");
		setIsRunning(false);
		audioRef.current.pause();
		audioRef.current.currentTime = 0;
	};

	/* Effects */
	// Session countdown
	useEffect(() => {
		let countDownTimeout;
		let switchModeTimeout;

		if (sessionSeconds === 0) {
			audioRef.current.currentTime = 0;
			audioRef.current.play();
			switchModeTimeout = setTimeout(() => {
				setSessionSeconds(sessionLength * 60);
				setMode("Break");
			}, 1000);
			return;
		}

		if (isRunning && mode === "Session") {
			countDownTimeout = setTimeout(() => {
				setSessionSeconds(ss => Math.max(ss - 1, 0));
			}, 1000);
		}

		return () => {
			clearTimeout(countDownTimeout);
			clearTimeout(switchModeTimeout);
		};
	}, [isRunning, mode, sessionSeconds, sessionLength]);

	// Break countdown
	useEffect(() => {
		let countDownTimeout;
		let switchModeTimeout;

		if (breakSeconds === 0) {
			// Leave countdown at 0 for a second
			audioRef.current.currentTime = 0;
			audioRef.current.play();
			switchModeTimeout = setTimeout(() => {
				setBreakSeconds(breakLength * 60);
				setMode("Session");
			}, 1000);
			return;
		}

		if (isRunning && mode === "Break") {
			countDownTimeout = setTimeout(() => {
				setBreakSeconds(bs => Math.max(bs - 1, 0));
			}, 1000);
		}

		return () => {
			clearTimeout(countDownTimeout);
			clearTimeout(switchModeTimeout);
		};
	}, [isRunning, mode, breakSeconds, breakLength]);

	return (
		<PageStructure>
			<div className="d-flex flex-wrap justify-content-around align-items-center">
				<BreakControls
					length={breakLength}
					setLength={setBreakLength}
					setSeconds={setBreakSeconds}
					isRunning={isRunning}
					onIncrement={handleIncrement}
					onDecrement={handleDecrement}
				/>
				<SessionControls
					length={sessionLength}
					setLength={setSessionLength}
					setSeconds={setSessionSeconds}
					isRunning={isRunning}
					onIncrement={handleIncrement}
					onDecrement={handleDecrement}
				/>
			</div>
			<TimerDisplay
				mode={mode}
				sessionTime={sessionTimeDisplay}
				breakTime={breakTimeDisplay}
				isRunning={isRunning}
				setIsRunning={setIsRunning}
				onReset={handleReset}
			/>
			<audio
				ref={audioRef}
				id="beep"
				preload="auto"
				src="https://cdn.freecodecamp.org/testable-projects-fcc/audio/BeepSound.wav"
			></audio>
		</PageStructure>
	);
}

// Layout wrapper
function PageStructure({ children }) {
	return (
		<div className="outer-container d-flex flex-column min-vh-100 min-vw-100 text-center fs-1 fw-bold bg-dark text-white">
			<h1 className="m-0 p-3">25 + 5 Clock</h1>
			<div className="inner-container flex-fill d-flex justify-content-center align-items-center">
				<div
					className="main-container w-50 border border-3 rounded border-white p-2 bg-dark bg-gradient"
					style={{ "--bs-bg-opacity": ".8" }}
				>
					{children}
				</div>
			</div>
		</div>
	);
}

// Break controls
function BreakControls({
	length,
	setLength,
	setSeconds,
	isRunning,
	onIncrement,
	onDecrement,
}) {
	return (
		<div className="break-container m-3">
			<label className="d-block" id="break-label">
				Break Length
			</label>
			<button
				className="btn"
				id="break-decrement"
				onClick={() => onDecrement(length, setLength, setSeconds)}
				disabled={isRunning}
			>
				<i className="bi bi-arrow-down-square fs-1"></i>
			</button>
			<span id="break-length">{length}</span>
			<button
				id="break-increment"
				className="btn"
				onClick={() => onIncrement(length, setLength, setSeconds)}
				disabled={isRunning}
			>
				<i className="bi bi-arrow-up-square fs-1"></i>
			</button>
		</div>
	);
}

// Session controls
function SessionControls({
	length,
	setLength,
	setSeconds,
	isRunning,
	onIncrement,
	onDecrement,
}) {
	return (
		<div className="session-container m-3">
			<label className="d-block" id="session-label">
				Session Length
			</label>
			<button
				id="session-decrement"
				className="btn"
				onClick={() => onDecrement(length, setLength, setSeconds)}
				disabled={isRunning}
			>
				<i className="bi bi-arrow-down-square fs-1"></i>
			</button>
			<span id="session-length">{length}</span>
			<button
				id="session-increment"
				className="btn"
				onClick={() => onIncrement(length, setLength, setSeconds)}
				disabled={isRunning}
			>
				<i className="bi bi-arrow-up-square fs-1"></i>
			</button>
		</div>
	);
}

// Timer display and controls
function TimerDisplay({
	mode,
	sessionTime,
	breakTime,
	isRunning,
	setIsRunning,
	onReset,
}) {
	return (
		<div className="timer-container m-3">
			<label
				className="d-block"
				id="timer-label"
				style={{ color: isRunning ? "lime" : "inherit" }}
			>
				{mode}
			</label>
			<div
				id="time-left"
				style={{ color: isRunning ? "lime" : "inherit" }}
			>
				{mode === "Session" ? sessionTime : breakTime}
			</div>
			<button
				className="btn"
				id="start_stop"
				onClick={() => setIsRunning(!isRunning)}
			>
				{isRunning ? (
					<i className="bi bi-pause-btn fs-1"></i>
				) : (
					<i className="bi bi-play-btn fs-1"></i>
				)}
			</button>
			<button className="btn" id="reset" onClick={onReset}>
				<i className="bi bi-rewind-btn fs-1"></i>
			</button>
		</div>
	);
}
