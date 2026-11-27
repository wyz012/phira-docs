#!/usr/bin/env bash
set -Eeuo pipefail

# Usage: build.sh <book-lang> <dest-dir>
#
# Build each language from the current source tree. Translations that are
# unavailable for a current section fall back to the source text.

book_lang=${1:?"Usage: $0 <book-lang> <dest-dir>"}
dest_dir=${2:?"Usage: $0 <book-lang> <dest-dir>"}

if [ "$book_lang" = "zh-CN" ]; then
    echo "::group::Building Chinese version"
else
    echo "::group::Building $book_lang version"
    # Set language and adjust site URL. Clear the redirects since they are
    # in sync with the source files, not the translation.
    export MDBOOK_BOOK__LANGUAGE=$book_lang
    export MDBOOK_OUTPUT__HTML__SITE_URL=/phira-doc/$book_lang/
    export MDBOOK_OUTPUT__HTML__REDIRECT='{}'

    # Include language-specific Pandoc configuration
    # if [ -f ".github/pandoc/$book_lang.yaml" ]; then
    #     export MDBOOK_OUTPUT__PANDOC__PROFILE__PDF__DEFAULTS=".github/pandoc/$book_lang.yaml"
    # fi
fi

mdbook build -d "$dest_dir"
# if [ -f "$dest_dir/pandoc/pdf/phira-doc.pdf" ]; then
#     mv "$dest_dir/pandoc/pdf/phira-doc.pdf" "$dest_dir/html/"
# fi

echo "::endgroup::"
