# Releasing

Release the [Android](https://github.com/idealprojects/maphero-live-tracking-android) and
[iOS](https://github.com/idealprojects/maphero-live-tracking-ios) SDKs first, and wait until the Android
version can be downloaded from Maven Central.

1. Set the version in `package.json`, `CHANGELOG.md`, and the client name in
   `MapHeroLiveTrackingModule.java` and `RNMapHeroLiveTracking.mm`. Set the Android SDK version in
   `android/build.gradle`.
2. Bring in the iOS SDK: `scripts/update-ios-sdk.sh 1.0.0`.
3. `yarn lint && yarn test`, and the [test matrix](docs/TEST_MATRIX.md) if tracking changed.
4. `npm pack --dry-run`, and read the list of files.
5. Commit, tag the commit `vVERSION`, such as `v1.0.0`, and push both.
6. Publish, with an npm account that may publish to `@mapngin`:

```bash
npm login
npm publish --access public
```

A published version can never be used again, even after it is removed.

Instead of step 6 you can run the **Publish** workflow on GitHub and choose the tag. It needs a
repository secret `NPM_TOKEN`: a granular token that may write to this package only.
