import { expect } from 'chai'
import { parseIsoDate } from "../app/utils/validators.js";

describe('validator', () => {
    it('parseIsoDate', () => {
        const date = '2027-01-05'
        const expected = { dateStr: '2027-01-05', dayOfWeek: 2 }
        const actual = parseIsoDate(date)
        expect(actual).to.deep.equal(expected)
    })
})



