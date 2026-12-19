## Unreleased

- Open local GLB and glTF models, record a camera view for each label and export viewer HTML from the demo.
- Support touch and mouse camera adjustments in the editor, with optional model-loading and HTML generation callbacks.
- Route examples, API documentation and reporting guidance to the maintained project.

## v2.1.0

- Add a Japanese annotation editor and read-only viewer for Three.js meshes and groups, with preview, local persistence and JSON import and export.
- Link captions, chapter controls and projected labels to the same model point and camera view.
- Include TypeScript declarations, ES modules and CommonJS builds with the package.
- Keep scroll stories and camera FOV animation available, preserving the original camera clip for export.

## v1.0


### v1.0.3
- Camera helper exports and imports 'draft' JSON with base64 images
- Updated peer dependency version requirements
- Added Drone build task for tag events

### v1.0.4
- Updated drone tasks for manual publish

### v1.0.5
- Camera helper captures lower res images (640x360) 
- Bump to Three.js r137

### v1.0.6
- Bump async from 2.6.3 to 2.6.4 in /examples/installation/webpack 