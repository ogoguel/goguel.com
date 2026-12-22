# Genealogy website

A small static website that presents a family history from a GEDCOM file.

- `index.html`: the main line of descent, drawn as a tree (four other shapes in the tabs below the drawing), with a search box and three family stories.
- `lignee.html`: the same line as a detailed timeline.
- `branches.html`: two branches of the family that split and meet again.
- `guiot.html`: the first written mention of the name (Guiot Goguel, Quingey), with transcription, translation and references.
- `arbre.html`: the full family tree, with search.
- `vue.html`: the ancestor fan, zoomable.
- `404.html`: the page shown for unknown addresses.
- `sources.html`: the sources: Robert Goguel's book, archives, and the civil records cited in the GEDCOM file (`build.py` exports them).

The pages are plain HTML, CSS and JavaScript with no framework, in French and English. `build.py` (Python 3, no dependencies) converts a GEDCOM file into `data/data.js`; with `--hide-living` it keeps only the names of people who are probably alive.
