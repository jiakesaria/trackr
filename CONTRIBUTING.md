# Contributing to Trackr

Thanks for taking the time. Here's how to get your changes in.

## Setup

Follow the [Getting Started](README.md#getting-started) section in the README. Make sure the test suite passes before you start:

```bash
bundle exec rspec
```

## Making changes

1. Fork the repo and create a branch off `main`:
   ```bash
   git checkout -b your-feature-name
   ```
2. Make your changes. Write tests if you're adding behavior.
3. Run the test suite:
   ```bash
   bundle exec rspec
   ```
4. Run the linter:
   ```bash
   bundle exec rubocop
   ```
5. Push your branch and open a pull request against `main`.

## Pull request expectations

- Keep PRs focused. One thing per PR.
- Describe what the change does and why in the PR body.
- If it's a bug fix, include a reproduction case or link to the issue.
- All CI checks must pass before merge.

## Questions

Open an issue if something's unclear.
