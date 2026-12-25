import { describe, expect, it } from 'vitest'
import { parseBulkQuestions } from '../parseBulkQuestions'

describe('parseBulkQuestions', () => {
  it('parses quoted CSV rows and detects duplicates', () => {
    const csv = `subject,question,a,b,c,d,correct,marks,negative_marks,explanation
Biology,"Powerhouse of cell, major site of ATP?",Nucleus,Mitochondria,Ribosome,Lysosome,B,4,1,"ATP synthesis"
Biology,"Powerhouse of cell, major site of ATP?",Nucleus,Mitochondria,Ribosome,Lysosome,B,4,1,"Dup"`
    const res = parseBulkQuestions(csv)
    expect(res.valid).toHaveLength(1)
    expect(res.valid[0].correct_option).toBe(1)
    expect(res.duplicates).toBe(1)
    expect(res.errors).toHaveLength(0)
  })

  it('parses JSON array and skips already-existing questions', () => {
    const json = JSON.stringify([
      {
        subject: 'Physics',
        question: 'SI unit of force?',
        options: ['Joule', 'Newton', 'Watt', 'Pascal'],
        correct: 1,
      },
      {
        subject: 'Chem',
        question: 'Atomic number of Carbon?',
        a: '4',
        b: '6',
        c: '8',
        d: '12',
        correct: 'B',
      },
    ])
    const res = parseBulkQuestions(json, ['si unit of force?'])
    expect(res.valid).toHaveLength(1)
    expect(res.valid[0].subject).toBe('Chemistry')
    expect(res.duplicates).toBe(1)
  })

  it('reports invalid rows clearly without crashing', () => {
    const res = parseBulkQuestions('[{"subject":"History","question":"Q?","a":"1","b":"2","c":"3","d":"4","correct":"Z"}]')
    expect(res.valid).toHaveLength(0)
    expect(res.errors.length).toBeGreaterThan(0)
  })
})
