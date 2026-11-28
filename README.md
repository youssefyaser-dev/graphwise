# graphwise

Type up to four functions of `x` and see them plotted on a canvas you can drag and zoom. Roots of the first function are marked on the x axis and listed in the side panel.

![Light theme](docs/screenshots/light.png)
![Dark theme, zoomed](docs/screenshots/dark-zoom.png)

## Notes

- Hand-written tokenizer and recursive-descent parser, no `eval`. Supports `+ - * / ^`, unary minus, implicit multiplication (`2x`, `3(x+1)`), `pi`, `e`, and `sin cos tan asin acos atan sqrt abs ln log exp floor ceil round sign sinh cosh tanh`.
- `^` is right associative and binds tighter than unary minus, so `-2^2` is `-4`.
- Curves break at discontinuities such as `1/x` and `tan(x)` instead of drawing a vertical line.
- Roots use sign changes plus bisection.
- No dependencies, no build step.

## Run

```
npm start      # http://localhost:8830
npm test       # 18 tests, node:test
```

Logic is in `src/expr.js`. MIT licensed.
