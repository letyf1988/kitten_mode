/** @odoo-module **/

import { registry } from "@web/core/registry";
import { browser } from "@web/core/browser/browser";

const KITTEN_COUNT = 18;
const MIN_SIZE = 60;
const MAX_SIZE = 250;
const MIN_DURATION = 3;
const MAX_DURATION = 8;

class KittenModeService {
    constructor(env, services) {
        this.env = env;
        this.kittens = [];
        this.poppedCount = 0;
        this.isActive = false;
        this.container = null;
        this.meowSound = null;
        this.meowLongSound = null;
        this.usedPositions = [];
        this.boundHandleKeyDown = this.handleKeyDown.bind(this);

        // Check URL parameter after DOM is ready
        browser.setTimeout(() => this.checkActivation(), 100);
    }

    checkActivation() {
        try {
            // Check URL parameter for kitten mode activation
            const urlParams = new URLSearchParams(window.location.search);
            const kittenParam = urlParams.get("kitten");

            if (kittenParam === "1") {
                browser.setTimeout(() => this.activate(), 100);
            }
        } catch (error) {
            console.error("Kitten mode activation check failed:", error);
        }
    }

    activate() {
        if (this.isActive) return;

        try {
            this.isActive = true;
            this.poppedCount = 0;
            this.usedPositions = [];

            // Add ESC key listener only when active
            document.addEventListener("keydown", this.boundHandleKeyDown, true);

            // Preload sounds
            this.meowSound = new Audio("/kitten_mode/static/sounds/meow.mp3");

            // Create container
            this.container = document.createElement("div");
            this.container.id = "kitten-mode-container";
            document.body.appendChild(this.container);

            // Generate kittens
            this.generateKittens();
        } catch (error) {
            console.error("Kitten mode activation failed:", error);
            this.deactivate();
        }
    }

    deactivate() {
        if (!this.isActive) return;

        try {
            this.isActive = false;

            // Remove ESC key listener
            document.removeEventListener("keydown", this.boundHandleKeyDown, true);

            // Remove all kittens and their event listeners
            this.kittens.forEach(kitten => {
                if (kitten.element) {
                    // Remove animation end listener to prevent memory leak
                    if (kitten.animationEndHandler) {
                        kitten.element.removeEventListener("animationend", kitten.animationEndHandler);
                    }
                    // Remove element from DOM
                    if (kitten.element.parentNode) {
                        kitten.element.remove();
                    }
                }
            });

            // Remove container
            if (this.container && this.container.parentNode) {
                this.container.remove();
            }

            this.kittens = [];
            this.container = null;
        } catch (error) {
            console.error("Kitten mode deactivation failed:", error);
        }
    }

    generateKittens() {
        for (let i = 0; i < KITTEN_COUNT; i++) {
            this.createKitten();
        }
    }

    getRandomPosition(size) {
        const screenWidth = window.innerWidth;
        const minDistance = size * 2.5; // Minimum distance between kittens
        let attempts = 0;
        let leftPos = 0;

        // Try to find a non-overlapping position
        while (attempts < 50) {
            leftPos = Math.random() * (screenWidth - size);

            // Check if this position overlaps with existing ones
            const overlaps = this.usedPositions.some(pos => {
                return Math.abs(pos - leftPos) < minDistance;
            });

            if (!overlaps) {
                this.usedPositions.push(leftPos);
                return leftPos;
            }
            attempts++;
        }

        // If we can't find a good position, just use a random one
        this.usedPositions.push(leftPos);
        return leftPos;
    }

    createKitten() {
        // Create wrapper div
        const wrapper = document.createElement("div");
        wrapper.className = "kitten-float";

        // Create image inside wrapper
        const kitten = document.createElement("img");
        kitten.src = "/kitten_mode/static/img/coco.png";
        kitten.className = "kitten-img";

        // Random size
        const size = Math.random() * (MAX_SIZE - MIN_SIZE) + MIN_SIZE;
        wrapper.style.width = `${size}px`;
        wrapper.style.height = `${size}px`;

        // Make image exactly fit the wrapper (SVG is already circular)
        kitten.style.width = `100%`;
        kitten.style.height = `100%`;
        kitten.style.objectFit = "cover";

        // Get non-overlapping horizontal position
        const leftPos = this.getRandomPosition(size);
        wrapper.style.left = `${leftPos}px`;

        // Start from bottom
        wrapper.style.bottom = `-${size}px`;

        // Random animation duration
        const duration = Math.random() * (MAX_DURATION - MIN_DURATION) + MIN_DURATION;
        wrapper.style.animationDuration = `${duration}s`;

        // Random rotation direction and speed
        const rotationDuration = Math.random() * 2 + 1;
        const rotationDirection = Math.random() > 0.5 ? "rotate-clockwise" : "rotate-counter";
        wrapper.style.animationName = `float-up, ${rotationDirection}`;
        wrapper.style.animationTimingFunction = "linear, ease-in-out";
        wrapper.style.animationIterationCount = "1, infinite";
        wrapper.style.animationDuration = `${duration}s, ${rotationDuration}s`;

        // Random delay for staggered effect
        const delay = Math.random() * 2;
        wrapper.style.animationDelay = `${delay}s`;

        // Append image to wrapper
        wrapper.appendChild(kitten);

        // Create kitten data object
        const kittenData = { element: wrapper, popped: false, animationEndHandler: null };

        // Remove element when animation ends
        const animationEndHandler = (e) => {
            if (e.animationName === "float-up" && wrapper.parentNode) {
                wrapper.remove();
                // Remove from kittens array
                const index = this.kittens.indexOf(kittenData);
                if (index > -1) {
                    this.kittens.splice(index, 1);
                }
            }
        };
        kittenData.animationEndHandler = animationEndHandler;
        wrapper.addEventListener("animationend", animationEndHandler);

        // Click handler
        wrapper.addEventListener("click", () => this.popKitten(kittenData));

        this.container.appendChild(wrapper);
        this.kittens.push(kittenData);
    }

    popKitten(kittenData) {
        if (kittenData.popped) return;

        try {
            kittenData.popped = true;
            this.poppedCount++;

            // Remove animation end listener to prevent memory leak
            if (kittenData.animationEndHandler) {
                kittenData.element.removeEventListener("animationend", kittenData.animationEndHandler);
            }

            // Play meow sound
            if (this.meowSound) {
                const sound = this.meowSound.cloneNode();
                sound.volume = 0.5;
                sound.play().catch(() => {
                    // Ignore audio play errors (browser autoplay policy)
                });
            }

            // Pop animation
            kittenData.element.classList.add("kitten-popped");

            // Remove after animation
            browser.setTimeout(() => {
                if (kittenData.element && kittenData.element.parentNode) {
                    kittenData.element.remove();
                }
            }, 500);

            // Check if all kittens popped
            if (this.poppedCount === KITTEN_COUNT) {
                this.allKittensPopped();
            }
        } catch (error) {
            console.error("Kitten pop failed:", error);
        }
    }

    allKittensPopped() {
        // Clean up
        this.deactivate();
    }

    handleKeyDown(event) {
        // Only handle ESC when kitten mode is active and event hasn't been handled by others
        if (event.key === "Escape" && this.isActive && !event.defaultPrevented) {
            // Don't prevent default to allow other handlers to work
            this.deactivate();
            // Stop propagation only after we handled it
            event.stopPropagation();
        }
    }
}

// Register the service
export const kittenModeService = {
    start(env, services) {
        return new KittenModeService(env, services);
    },
};

registry.category("services").add("kitten_mode", kittenModeService);
