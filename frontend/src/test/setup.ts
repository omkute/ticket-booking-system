import "@testing-library/jest-dom";

// jsdom does not implement the native dialog lifecycle.
HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
HTMLDialogElement.prototype.close ??= function () { this.open = false; };
