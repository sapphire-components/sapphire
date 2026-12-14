/* Component ShiftTable */

SapphireWidgets.ShiftTable = (widgetId, topLimit) => {
	const windowScrollYLimit = topLimit;

	document.querySelector('.ShiftTable').style.opacity = 0.5;

	const firstColumnWidth = 400;

	// let topLimitWithoutIframe = document.querySelector('.WorklistPageHeader')?.getBoundingClientRect().bottom || 173;
	// if (topLimitWithoutIframe < 173) {
	// 	topLimitWithoutIframe = 173;
	// }

	// let headerTopWithoutIframe = document.querySelector('.ShiftTable__Header')?.getBoundingClientRect().top || 154;
	// if (headerTopWithoutIframe < 154) {
	// 	headerTopWithoutIframe = 154;
	// }

	console.log('ShiftTable init', windowScrollYLimit);

	$(document).ready(() => {
		function isInIframe() {
			return window.self !== window.top;
		}

		function getElementTopWindowRect(selector) {
			const el = document.querySelector(selector);
			if (!el) return null;

			const elRect = el.getBoundingClientRect();

			const iframeEl = window.frameElement;
			if (!iframeEl) {
				return elRect;
			}

			const iframeRect = iframeEl.getBoundingClientRect();

			return {
				bottom: elRect.bottom,
				height: elRect.height,
				left: elRect.left,
				outerBottom: Math.ceil(iframeRect.top + elRect.bottom),
				outerLeft: Math.ceil(iframeRect.left + elRect.left),
				outerRight: Math.ceil(iframeRect.left + elRect.right),
				outerTop: Math.ceil(iframeRect.top + elRect.top),
				right: elRect.right,
				top: elRect.top,
				width: elRect.width,
			};
		}

		function calculateFloatingHeader() {
			const shiftTableEl = document.getElementById(widgetId);
			const shiftTableHeaderEl = shiftTableEl.querySelector('.ShiftTable__Header');

			const rectContent = getElementTopWindowRect('.ShiftTable__Content');
			if (isInIframe()) {
				if (window.top.scrollY >= windowScrollYLimit) {
					shiftTableHeaderEl.style.position = 'sticky';
					shiftTableHeaderEl.style.top = `${window.top.scrollY - windowScrollYLimit}px`;
				} else {
					shiftTableHeaderEl.style.position = 'static';
					shiftTableHeaderEl.style.removeProperty('top');
				}
			} else {
				shiftTableHeaderEl.style.position = 'sticky';
				shiftTableHeaderEl.style.zIndex = 4;

				const shiftTableRect = shiftTableEl.getBoundingClientRect();
				const maxOffset = shiftTableRect.height - shiftTableHeaderEl.offsetHeight;
				const offset = Math.min(Math.max(0, windowScrollYLimit - shiftTableRect.top), maxOffset);

				shiftTableHeaderEl.style.top = `${offset}px`;
			}
		}

		function calculateHourWidth() {
			const shiftTableEl = document.getElementById(widgetId);

			if (!shiftTableEl) {
				return;
			}

			const headerWidth = shiftTableEl.querySelector('.ShiftTable__HeaderLabels').getBoundingClientRect().width;
			const numberOfHours = Array.from(shiftTableEl.querySelectorAll('.ShiftTable__HeaderLabels .ShiftTableCell')).length;
			const hourWidth = headerWidth / numberOfHours;

			shiftTableEl.style.setProperty('--shifttable-hour-width', `${hourWidth}px`);

			if (shiftTableEl.querySelector('.HourLine')) {
				const column = +shiftTableEl.querySelector('.HourLine').dataset.column;
				const minutes = +shiftTableEl.querySelector('.HourLine').dataset.minutes;
				const minutesConvertedtoPixels = (minutes * hourWidth) / 60;
				const leftInPx = (column - 1) * hourWidth + minutesConvertedtoPixels + firstColumnWidth + 24;
				shiftTableEl.querySelector('.HourLine').style.left = `${leftInPx}px`;
			}
		}

		setTimeout(() => {
			const shiftTableEl = document.getElementById(widgetId);

			document.querySelector('.ShiftTable').style.opacity = 1;

			if (!window.top.document.documentElement.hasAttribute('data-shifttable-binded')) {
				window.top.document.documentElement.dataset.shifttableBinded = 'true';
				window.top.addEventListener('scroll', () => {
					calculateFloatingHeader();
				});
			}

			shiftTableEl.addEventListener('scroll', () => {
				const horizontalScroll = shiftTableEl.scrollLeft;
				shiftTableEl.style.setProperty('--shifttable-horizontal-scroll', `${horizontalScroll}px`);
			});

			const resizeObserver = new ResizeObserver(() => {
				calculateHourWidth();
			});
			resizeObserver.observe(shiftTableEl);

			let mutationTimeoutId;
			const mutationObserver = new MutationObserver((mutations) => {
				clearTimeout(mutationTimeoutId);
				// console.log('MutationObserver');

				mutationTimeoutId = setTimeout(() => {
					const progressEls = shiftTableEl.querySelectorAll('.ShiftTableCardProgress');
					progressEls.forEach((el) => {
						// console.log('Possible width change');
						calculateHourWidth();
						el._instance.setTableCardProgress();
					});
				}, 500);
			});
			mutationObserver.observe(shiftTableEl, {
				subtree: true,
				childList: true,
				attributes: true,
				attributeFilter: ['style', 'class'],
			});

			calculateFloatingHeader();
		}, 250);
	});
};
