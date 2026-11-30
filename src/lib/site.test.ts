import { test } from "node:test";
import assert from "node:assert/strict";
import { whatsappUrl } from "./site";

test("WhatsApp link without a message keeps an empty text parameter", () => {
  assert.equal(whatsappUrl(), "https://api.whatsapp.com/send/?phone=920022287&text&type=phone_number&app_absent=0");
  assert.equal(whatsappUrl("  "), "https://api.whatsapp.com/send/?phone=920022287&text&type=phone_number&app_absent=0");
});
test("WhatsApp link url-encodes the prefilled message", () => {
  assert.equal(
    whatsappUrl("Hello, I'd like details about Oluo 22 – unit A02."),
    `https://api.whatsapp.com/send/?phone=920022287&text=${encodeURIComponent("Hello, I'd like details about Oluo 22 – unit A02.")}&type=phone_number&app_absent=0`,
  );
  assert.equal(whatsappUrl("مرحبا & أهلا"), "https://api.whatsapp.com/send/?phone=920022287&text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%20%26%20%D8%A3%D9%87%D9%84%D8%A7&type=phone_number&app_absent=0");
});
