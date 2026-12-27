import styles from './AppHeader.module.scss';

/**
 * Startly slanted wordmark whose `y` descender flows smoothly leftward beneath `artl` toward `Start`.
 */
export function StartlyLogo() {
  return (
    <svg
      className={styles.logoSvg}
      viewBox="0 0 92 40"
      width="74"
      height="32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g className={styles.wordmarkGroup} transform="translate(-39 0)">
        <text
          x="42"
          y="27"
          className={styles.wordmarkText}
          transform="skewX(-10.5) translate(5 0)"
        >
          Startl
        </text>
        {/* Custom slanted `y` whose right leg bends seamlessly leftward into the sweeping tail swash */}
        <path
          className={styles.ySwash}
          transform="translate(-4.6 0)"
          d="M111.7 12.8H115.6L116.7 22.5L121.4 12.8H125.4L117.1 28.6C115.4 31.8 113.0 33.6 108.8 33.6C102.2 33.6 95.8 31.4 87.6 31.4C80.5 31.4 74.4 32.4 69.3 34.4C68.6 34.6 68.3 34.0 68.9 33.5C73.9 30.2 80.5 29.0 88.2 29.2C96.3 29.4 102.3 31.0 107.9 31.0C110.9 31.0 112.7 29.8 113.9 27.3L111.7 12.8Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}
