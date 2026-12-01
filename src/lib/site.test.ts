import { test } from "node:test";
import assert from "node:assert/strict";
import { toIntl, UNIFIED_PHONE, whatsappUrl } from "./site";

test("official unified phone stays unchanged for display and calls", () => {
  assert.equal(UNIFIED_PHONE, "920022287");
  assert.equal(toIntl(UNIFIED_PHONE), "920022287");
});
test("WhatsApp accepts a specific phone with or without a message", () => {
  assert.equal(whatsappUrl("Hello & welcome", "966570020095"), "https://api.whatsapp.com/send/?phone=966570020095&text=Hello%20%26%20welcome&type=phone_number&app_absent=0");
  assert.equal(whatsappUrl(undefined, "966570020093"), "https://api.whatsapp.com/send/?phone=966570020093&text&type=phone_number&app_absent=0");
});
test("sales mobiles convert from local to international format", () => {
  assert.equal(toIntl("0570020095"), "966570020095");
  assert.equal(toIntl("0570020093"), "966570020093");
  assert.equal(toIntl("0554745500"), "966554745500");
  assert.equal(toIntl("966570020095"), "966570020095");
});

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
