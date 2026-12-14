import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseLicListing,matchLicPlans} from '../app/lic-search.ts';
test('extracts official plan and version, matches names and refuses external links',()=>{
  const html=`<table><tr><td>1</td><td><a href="/web/guest/utsav">LIC&#39;s Jeevan Utsav</a></td><td>771</td><td>512N363V02</td></tr><tr><td>2</td><td><a href="https://example.com/fake">Fake</a></td><td>123</td><td>512N111V01</td></tr></table>`;
  const plans=parseLicListing(html,'Whole life');
  assert.equal(plans.length,1);assert.equal(plans[0].title,"LIC's Jeevan Utsav");assert.equal(plans[0].officialUrl,'https://licindia.in/web/guest/utsav');
  assert.equal(matchLicPlans(plans,'jeevan utsav')[0].planNumber,'771');assert.equal(matchLicPlans(plans,'771').length,1);assert.equal(matchLicPlans(plans,'not found').length,0);
});
