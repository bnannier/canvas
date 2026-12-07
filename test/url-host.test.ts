import { expect, it } from "bun:test";
import { urlHost } from "../src/style/url-host.ts";

it.each([
  ["https://www.react.dev/learn?x=1#top", "react.dev"],
  ["HTTP://Example.COM:8080/a", "example.com"],
  ["https://user:pass@docs.example.org/x", "docs.example.org"],
  ["react.dev/learn", "react.dev"],
  ["https://[::1]:3000/", "[::1]"],
  ["wwwexample.com", "wwwexample.com"],
  ["HTTPS://WWW.BÜCHER.DE?x=1", "bücher.de"],
  ["", ""],
  ["  Not a URL  ", "Not a URL"],
  ["   /no-host ", "/no-host"],
])("reads the display host of %s", (address, host) => expect(urlHost(address)).toBe(host));
