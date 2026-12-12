# js-yaml 4.3.2

The validator loads the self-contained CommonJS distribution of js-yaml using the YAML core schema. The installed skill needs no package installation. The original MIT license is in [js-yaml.LICENSE](js-yaml.LICENSE).

To reproduce from this directory, use `npm pack --ignore-scripts js-yaml@4.3.2`. Compare the tarball's SHA-512 with npm's `dist.integrity` for that version before extracting.

```sh
openssl dgst -sha512 -binary js-yaml-4.3.2.tgz | openssl base64 -A
tar -xOf js-yaml-4.3.2.tgz package/dist/js-yaml.min.js > js-yaml.cjs
tar -xOf js-yaml-4.3.2.tgz package/LICENSE > js-yaml.LICENSE
```

- npm tarball integrity `sha512-SFNOvSJ+Dgf/9An904Yx+CgSlIPCkIpao4qo51lpee25TIRejdH3rhR4EZMGoNx3/TP3O+wzWuiTFl4sqbltzA==`
- Unmodified bundle SHA-256 `32391560601990bb6e0daabd8106a35a6a539de088532413931a70a4cb4f4769`
