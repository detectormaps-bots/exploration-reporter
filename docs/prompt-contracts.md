# Prompt Contracts

Each AI step must receive structured input and return structured output.

## 1. CSV Work Summary
**Input**
- project metadata
- parsed rows
- validated metrics
- data quality flags

**Output**
- work summary JSON
- notable results list
- narrative points
- unresolved issues

## 2. Report Outline
**Input**
- project metadata
- jurisdiction rules
- prior report retrieval results
- work summary JSON

**Output**
- ordered section list
- required evidence per section
- missing-data warnings
- optional sections

## 3. Section Draft
**Input**
- section spec
- relevant retrieved context
- structured data
- company template rules
- style constraints

**Output**
- prose
- source references
- confidence flags
- missing-information notes

## 4. Critique
**Input**
- section draft
- source references
- structured metrics
- jurisdiction rules

**Output**
- pass/fail
- issues
- unsupported claims
- recommended edits

## Implementation rules
- JSON first, prose second
- no numeric claim without a structured source
- prompt versions must be stored
- prompts should be section-sized, not full-report-sized
