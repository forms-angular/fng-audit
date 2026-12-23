var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
import mongoose from 'mongoose';
import fngAudit from "../src/server/fng-audit.js";
import { assert } from 'chai';
mongoose.connect("mongodb://127.0.0.1:27017/fng_audit_test", {});
mongoose.Promise = global.Promise;
// mongoose.set('debug', true);
var testSchema = new mongoose.Schema({
    aString: { type: String },
    aNumber: { type: Number },
    aBoolean: { type: Boolean },
    aDate: { type: Date },
    strings: { type: [String] },
    subObject: {
        attrib: Number
    }
});
testSchema.plugin(fngAudit.plugin);
var Test;
try {
    Test = mongoose.model("test");
}
catch (e) {
    Test = mongoose.model("test", testSchema);
}
var secureTestSchema = new mongoose.Schema({
    name: { type: String },
    login: {
        username: { type: String },
        hash: { type: String, secure: true },
        keys: {
            type: [new mongoose.Schema({
                    label: { type: String },
                    keyHash: { type: String, secure: true }
                })]
        }
    }
});
secureTestSchema.plugin(fngAudit.plugin);
var SecureTest;
try {
    SecureTest = mongoose.model("securetest");
}
catch (e) {
    SecureTest = mongoose.model("securetest", secureTestSchema);
}
describe('Object cleaning', function () {
    it('returns a simple populated object', function () {
        var obj = { a: 1, b: 'two' };
        assert.deepEqual(obj, fngAudit.clean(obj));
    });
    it('returns a nested object', function () {
        var obj = { a: 1, b: 'two', c: { c1: 1, c2: 'two' } };
        assert.deepEqual(obj, fngAudit.clean(obj));
    });
    it('strips out an empty array', function () {
        var obj = { a: 1, b: 'two', c: [] };
        var obj2 = fngAudit.clean(obj);
        assert.equal(obj.a, obj2.a);
        assert.equal(obj.b, obj2.b);
        assert.isUndefined(obj2.c);
    });
    it('handles an array of strings', function () {
        var obj = { a: 1, b: 'two', c: ['abb', 'ssss'] };
        assert.deepEqual(obj, fngAudit.clean(obj));
    });
    it('handles an array of populated objects', function () {
        var obj = { a: 1, b: 'two', c: [{ a: 'abb' }, { a: 'ssss' }] };
        assert.deepEqual(obj, fngAudit.clean(obj));
    });
    it('strips empty arrays from an array of populated objects', function () {
        var obj = { a: 1, b: 'two', c: [{ a: 'abb', b: [] }, { a: 'ssss', b: ['asds'] }] };
        var obj2 = fngAudit.clean(obj);
        assert.isUndefined(obj2.c[0].b);
    });
    it('strips empty objects that only contained empty arrays', function () {
        var obj = { a: 1, b: 'two', loseMe: { b: [], c: [] } };
        var obj2 = fngAudit.clean(obj);
        assert.isUndefined(obj2.loseMe);
    });
    it('works with example a', function () {
        var obj = {
            "_id": "5a1c67283238582fc7e90db3",
            "aString": "Original",
            "aNumber": 1,
            "__v": 0,
            "strings": []
        };
        assert.deepEqual({
            "_id": "5a1c67283238582fc7e90db3",
            "aString": "Original",
            "aNumber": 1,
        }, fngAudit.clean(obj));
    });
});
describe('Mongoose Plugin', function () {
    var handledErr;
    function clearDownDB() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            Test.deleteMany({}),
                            fngAudit.Audit.deleteMany({})
                        ])];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    before('set up the audit plugin', function () {
        fngAudit.controller({
            mongoose: mongoose,
            app: {
                get: function () {
                }
            },
            getResourceFromCollection: function () {
                return {
                    resourceName: 'test',
                    model: Test,
                    options: {}
                };
            },
            extractTimestampFromMongoID: function (id) {
                var timestamp = id.toString().substring(0, 8);
                return new Date(parseInt(timestamp, 16) * 1000);
            }
        }, function (array) { return array; }, {
            errorHandler: function (err) {
                handledErr = err.toString();
            }
        });
    });
    describe('Error handling', function () {
        it('calls an error handler', function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, Test.create([{ aString: 'Original' }])];
                        case 1:
                            test = _a.sent();
                            return [4 /*yield*/, Test.findByIdAndUpdate(test[0]._id, { $rename: { aString: 'NewVal' } })
                                    .catch(function () {
                                    assert.equal(handledErr, 'No audit trail support for $rename');
                                })];
                        case 2:
                            _a.sent();
                            assert.equal(handledErr, 'No audit trail support for $rename');
                            return [2 /*return*/];
                    }
                });
            });
        });
    });
    describe('auditAdHocEvent', function () {
        it('copes with null values in the details', function () {
            return __awaiter(this, void 0, void 0, function () {
                var rec;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.auditAdHocEvent('someone', 'Ad hoc', { a: null, b: { 'c.d': 1, e: null } })];
                        case 1:
                            rec = _a.sent();
                            assert.deepEqual(rec.dets, { a: null, b: { 'c-d': 1, e: null } });
                            return [2 /*return*/];
                    }
                });
            });
        });
    });
    describe('save', function () {
        var orig, modified, origId;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test, test2;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1 };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            origId = orig._id.toString();
                            test[0].set({ aString: 'Update', aNumber: 2, aBoolean: true });
                            return [4 /*yield*/, test[0].save()];
                        case 3:
                            test2 = _a.sent();
                            modified = test2.toObject();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, origId, '0', true, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(obj, fngAudit.clean(orig));
                done();
            });
        });
        it('returns history', function (done) {
            fngAudit.getAuditTrail({ getResource: function () { return true; }, extractTimestampFromMongoID: function () { return new Date(); } }, 'test', origId, null, function (err, obj) {
                assert.isNull(err);
                assert.match(obj[0].comment, /modified /);
                assert.match(obj[0].comment, /aBoolean/);
                assert.match(obj[0].comment, /aNumber/);
                assert.match(obj[0].comment, /aString/);
                done();
            });
        });
    });
    describe('findOneAndUpdate', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1, subObject: { attrib: 1 } };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            return [4 /*yield*/, Test.findByIdAndUpdate(test[0]._id, {
                                    $set: { aString: 'NewVal', 'subObject.attrib': 2 },
                                    $push: { strings: 'add' }
                                })];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('findOneAndUpdate - using an object or new vals', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1, subObject: { attrib: 1 } };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            return [4 /*yield*/, Test.findByIdAndUpdate(test[0]._id, { aString: 'NewVal' })];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('update', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1 };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            return [4 /*yield*/, Test.updateOne({ aString: 'New' })];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('updateOne', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1, subObject: { attrib: 1 } };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            return [4 /*yield*/, Test.updateOne({ aString: 'New', 'subObject.attrib': 42 })];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('findByIdAndDelete', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1 };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            delete orig.__v;
                            return [4 /*yield*/, Test.findByIdAndDelete(test[0]._id)];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('deleteOne', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1 };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            delete orig.__v;
                            return [4 /*yield*/, Test.deleteOne({ aString: 'Original' })];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('deleting a document', function () {
        function deletedWith(method) {
            return __awaiter(this, void 0, void 0, function () {
                var doc, _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _c.sent();
                            return [4 /*yield*/, Test.create([{ aString: 'Original', aNumber: 1 }])];
                        case 2:
                            doc = (_c.sent())[0];
                            return [4 /*yield*/, doc[method]()];
                        case 3:
                            _c.sent();
                            _b = (_a = assert).equal;
                            return [4 /*yield*/, Test.countDocuments({})];
                        case 4:
                            _b.apply(_a, [_c.sent(), 0, 'should have deleted the document']);
                            return [2 /*return*/, fngAudit.Audit.countDocuments({})];
                    }
                });
            });
        }
        it('creates one audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _b = (_a = assert).equal;
                            return [4 /*yield*/, deletedWith('deleteOne')];
                        case 1:
                            _b.apply(_a, [_c.sent(), 1]);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates no audit record when asked not to', function () {
            return __awaiter(this, void 0, void 0, function () {
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _b = (_a = assert).equal;
                            return [4 /*yield*/, deletedWith('deleteNoAudit')];
                        case 1:
                            _b.apply(_a, [_c.sent(), 0]);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('still audits other deletions that are given the same options', function () {
            return __awaiter(this, void 0, void 0, function () {
                var _a, first, second, options, _b, _c, _d, _e;
                return __generator(this, function (_f) {
                    switch (_f.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _f.sent();
                            return [4 /*yield*/, Test.create([{ aString: 'First', aNumber: 1 }, { aString: 'Second', aNumber: 2 }])];
                        case 2:
                            _a = _f.sent(), first = _a[0], second = _a[1];
                            options = {};
                            return [4 /*yield*/, first.deleteOne(options)];
                        case 3:
                            _f.sent();
                            return [4 /*yield*/, Test.deleteOne({ _id: second._id }, options)];
                        case 4:
                            _f.sent();
                            _c = (_b = assert).equal;
                            return [4 /*yield*/, Test.countDocuments({})];
                        case 5:
                            _c.apply(_b, [_f.sent(), 0]);
                            _e = (_d = assert).equal;
                            return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 6:
                            _e.apply(_d, [_f.sent(), 2]);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('deletes the document when nothing waits for deleteNoAudit()', function () {
            return __awaiter(this, void 0, void 0, function () {
                var doc, _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _c.sent();
                            return [4 /*yield*/, Test.create([{ aString: 'Original', aNumber: 1 }])];
                        case 2:
                            doc = (_c.sent())[0];
                            doc.deleteNoAudit();
                            return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, 200); })];
                        case 3:
                            _c.sent();
                            _b = (_a = assert).equal;
                            return [4 /*yield*/, Test.countDocuments({})];
                        case 4:
                            _b.apply(_a, [_c.sent(), 0]);
                            return [2 /*return*/];
                    }
                });
            });
        });
    });
    describe('findOneAndDelete', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1 };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            delete orig.__v;
                            return [4 /*yield*/, Test.findOneAndDelete({ aString: 'Original' })];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('deleteMany', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1 };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            delete orig.__v;
                            return [4 /*yield*/, Test.findOneAndDelete({ aString: 'Original' })];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('updateMany', function () {
        var orig;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                var test;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            orig = { aString: 'Original', aNumber: 1 };
                            return [4 /*yield*/, Test.create([orig])];
                        case 2:
                            test = _a.sent();
                            orig = test[0].toObject();
                            return [4 /*yield*/, Test.updateMany({ aString: 'Original' }, { aString: 'New' })];
                        case 3:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('creates an audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var count;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.countDocuments({})];
                        case 1:
                            count = _a.sent();
                            assert.equal(count, 1);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('records changes in audit record', function () {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id })];
                        case 1:
                            auditRecs = _a.sent();
                            assert.equal(auditRecs.length, 1);
                            assert.exists(auditRecs[0].chg);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('returns version 0', function (done) {
            fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) {
                assert.isNull(err);
                assert.deepEqual(fngAudit.clean(JSON.parse(JSON.stringify(obj))), fngAudit.clean(JSON.parse(JSON.stringify(orig))));
                done();
            });
        });
    });
    describe('query $set of values that are falsy or objects', function () {
        var cases = {
            aNumber: { orig: 5, set: 0, expected: [5, 0] },
            aBoolean: { orig: true, set: false, expected: [true, false] },
            aString: { orig: 'old', set: '', expected: ['old', ''] },
            aDate: { orig: new Date('2020-01-01'), set: new Date('2026-01-02'), expected: ['2020-01-01T00:00:00.000Z', '2026-01-02T00:00:00.000Z'] },
            subObject: { orig: { attrib: 1 }, set: { attrib: 2 }, expected: { attrib: [1, 2] } },
        };
        Object.keys(cases).forEach(function (key) {
            it("records the new value of ".concat(key), function () {
                return __awaiter(this, void 0, void 0, function () {
                    var test, orig, auditRecs, obj;
                    var _a, _b;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0: return [4 /*yield*/, clearDownDB()];
                            case 1:
                                _c.sent();
                                return [4 /*yield*/, Test.create([(_a = {}, _a[key] = cases[key].orig, _a)])];
                            case 2:
                                test = _c.sent();
                                orig = test[0].toObject();
                                return [4 /*yield*/, Test.updateOne({ _id: orig._id }, { $set: (_b = {}, _b[key] = cases[key].set, _b) })];
                            case 3:
                                _c.sent();
                                return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: orig._id }).lean()];
                            case 4:
                                auditRecs = _c.sent();
                                assert.equal(auditRecs.length, 1);
                                assert.deepEqual(auditRecs[0].chg[key], cases[key].expected);
                                return [4 /*yield*/, new Promise(function (resolve, reject) {
                                        fngAudit.getVersion(Test, orig._id.toString(), '0', false, "bail", function (err, obj) { return err ? reject(err) : resolve(obj); });
                                    })];
                            case 5:
                                obj = _c.sent();
                                assert.deepEqual(JSON.parse(JSON.stringify(obj))[key], JSON.parse(JSON.stringify(orig))[key]);
                                return [2 /*return*/];
                        }
                    });
                });
            });
        });
        it('records the new value of an array', function () {
            return __awaiter(this, void 0, void 0, function () {
                var test, id, auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, clearDownDB()];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, Test.create([{ strings: ['a'] }])];
                        case 2:
                            test = _a.sent();
                            id = test[0]._id;
                            return [4 /*yield*/, Test.updateOne({ _id: id }, { $set: { strings: ['z'] } })];
                        case 3:
                            _a.sent();
                            return [4 /*yield*/, fngAudit.Audit.find({ c: 'test', cId: id }).lean()];
                        case 4:
                            auditRecs = _a.sent();
                            assert.include(JSON.stringify(auditRecs[0].chg), '"z"');
                            return [2 /*return*/];
                    }
                });
            });
        });
    });
    describe('secure fields', function () {
        var id;
        function auditText() {
            return __awaiter(this, void 0, void 0, function () {
                var auditRecs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fngAudit.Audit.find({ c: 'securetest', cId: id }).lean()];
                        case 1:
                            auditRecs = _a.sent();
                            return [2 /*return*/, JSON.stringify(auditRecs.map(function (a) { return a.chg; }))];
                    }
                });
            });
        }
        beforeEach(function () {
            return __awaiter(this, void 0, void 0, function () {
                var docs;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, Promise.all([SecureTest.deleteMany({}), fngAudit.Audit.deleteMany({})])];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, SecureTest.create([{
                                        name: 'Original',
                                        login: { username: 'u1', hash: 'SECRET-HASH-1', keys: [{ label: 'k1', keyHash: 'SECRET-KEY-1' }] }
                                    }])];
                        case 2:
                            docs = _a.sent();
                            id = docs[0]._id;
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('are left out when a document is saved', function () {
            return __awaiter(this, void 0, void 0, function () {
                var doc, text;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, SecureTest.findById(id)];
                        case 1:
                            doc = _a.sent();
                            doc.set({ name: 'Update', 'login.hash': 'SECRET-HASH-2' });
                            doc.login.keys.push({ label: 'k2', keyHash: 'SECRET-KEY-2' });
                            return [4 /*yield*/, doc.save()];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, auditText()];
                        case 3:
                            text = _a.sent();
                            assert.include(text, 'Update');
                            assert.include(text, 'k2');
                            assert.notInclude(text, 'SECRET');
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('are left out of a $set', function () {
            return __awaiter(this, void 0, void 0, function () {
                var text;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, SecureTest.findByIdAndUpdate(id, { $set: { name: 'Update', 'login.hash': 'SECRET-HASH-2' } })];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, auditText()];
                        case 2:
                            text = _a.sent();
                            assert.include(text, 'Update');
                            assert.notInclude(text, 'SECRET');
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('are left out of a $push', function () {
            return __awaiter(this, void 0, void 0, function () {
                var text;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, SecureTest.updateOne({ _id: id }, { $push: { 'login.keys': { label: 'k2', keyHash: 'SECRET-KEY-2' } } })];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, auditText()];
                        case 2:
                            text = _a.sent();
                            assert.include(text, 'k2');
                            assert.notInclude(text, 'SECRET');
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('are left out of a positional $set', function () {
            return __awaiter(this, void 0, void 0, function () {
                var text;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, SecureTest.updateOne({ _id: id }, { $set: { 'login.keys.0.keyHash': 'SECRET-KEY-2', 'login.keys.0.label': 'k1b' } })];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, auditText()];
                        case 2:
                            text = _a.sent();
                            assert.include(text, 'k1b');
                            assert.notInclude(text, 'SECRET');
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('are left out when a document is deleted', function () {
            return __awaiter(this, void 0, void 0, function () {
                var text;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, SecureTest.deleteOne({ _id: id })];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, auditText()];
                        case 2:
                            text = _a.sent();
                            assert.include(text, 'Original');
                            assert.notInclude(text, 'SECRET');
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('are left out when a subdocument is removed', function () {
            return __awaiter(this, void 0, void 0, function () {
                var text;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, SecureTest.findByIdAndUpdate(id, { $set: { login: { username: 'u2' } } })];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, auditText()];
                        case 2:
                            text = _a.sent();
                            assert.include(text, 'u2');
                            assert.notInclude(text, 'SECRET');
                            return [2 /*return*/];
                    }
                });
            });
        });
    });
    describe('stripped fields during unpatch', function () {
        var StripSchema = new mongoose.Schema({
            name: String,
            nested: {
                note: String,
                counts: [{ workerId: String, awareOfCareplansUpTo: Date }]
            }
        });
        StripSchema.plugin(fngAudit.plugin, { strip: ['nested.counts'] });
        var StripTest = mongoose.model('striptest', StripSchema);
        beforeEach(function () {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, Promise.all([StripTest.deleteMany({}), fngAudit.Audit.deleteMany({ c: 'striptest' })])];
                        case 1:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('ignores stripped paths in historical audit records when unpatching', function () {
            return __awaiter(this, void 0, void 0, function () {
                var doc, obj;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, StripTest.create({
                                name: 'v1',
                                nested: { note: 'after', counts: [] }
                            })];
                        case 1:
                            doc = _a.sent();
                            // Simulate historical audit entries written before nested.counts was stripped,
                            // including an out-of-bounds array index delta that would otherwise throw on unpatch.
                            return [4 /*yield*/, fngAudit.Audit.create([
                                    {
                                        c: 'striptest',
                                        cId: doc._id,
                                        ver: 1,
                                        chg: {
                                            nested: {
                                                note: ['before', 'after'],
                                                counts: { '33': { awareOfCareplansUpTo: ['2023-02-25T00:00:00.000Z'] }, _t: 'a' }
                                            }
                                        }
                                    },
                                    {
                                        c: 'striptest',
                                        cId: doc._id,
                                        ver: 2,
                                        chg: {
                                            nested: {
                                                counts: { '33': { awareOfCareplansUpTo: ['2023-02-25T00:00:00.000Z'] }, _t: 'a' }
                                            }
                                        }
                                    }
                                ])];
                        case 2:
                            // Simulate historical audit entries written before nested.counts was stripped,
                            // including an out-of-bounds array index delta that would otherwise throw on unpatch.
                            _a.sent();
                            return [4 /*yield*/, new Promise(function (resolve, reject) {
                                    fngAudit.getVersion(StripTest, doc._id.toString(), '1', false, 'bail', function (err, res) { return err ? reject(err) : resolve(res); });
                                })];
                        case 3:
                            obj = _a.sent();
                            assert.equal(obj.nested.note, 'before');
                            return [2 /*return*/];
                    }
                });
            });
        });
    });
});
describe('describeChanges', function () {
    var contactSchema = new mongoose.Schema({
        contact: { type: mongoose.Schema.Types.ObjectId, ref: 'person' },
        relationship: { type: String, form: { label: 'Relationship to Client' } },
        pin: { type: String, secure: true }
    });
    var schema = new mongoose.Schema({
        client: {
            ssId: { type: String, form: { label: 'SS Reference' } },
            allergies: String,
            startDate: Date
        },
        hiddenThing: { type: String, form: { hidden: true } },
        contactList: [contactSchema],
        tags: [String]
    });
    it('labels a changed nested field from form.label', function () {
        var details = fngAudit.describeChanges(schema, { client: { ssId: ['123456', '1234567'] } });
        assert.deepEqual(details, [{
                path: 'client.ssId', label: 'SS Reference', kind: 'changed',
                from: { value: '123456', type: 'String', ref: undefined },
                to: { value: '1234567', type: 'String', ref: undefined }
            }]);
    });
    it('title-cases a field without a label and reports added and removed values', function () {
        var details = fngAudit.describeChanges(schema, { client: { allergies: ['Penicillin'], startDate: ['2026-01-01T00:00:00.000Z', 0, 0] } });
        assert.equal(details[0].label, 'Allergies');
        assert.equal(details[0].kind, 'added');
        assert.equal(details[0].to.value, 'Penicillin');
        assert.equal(details[1].label, 'Start Date');
        assert.equal(details[1].kind, 'removed');
        assert.equal(details[1].from.type, 'Date');
    });
    it('leaves out secure fields but not form-hidden ones', function () {
        assert.deepEqual(fngAudit.describeChanges(schema, { contactList: { _t: 'a', '0': { pin: ['1', '2'] } } }), []);
        assert.equal(fngAudit.describeChanges(schema, { hiddenThing: ['a', 'b'] }).length, 1);
    });
    it('describes an added array item field by field, without secure fields', function () {
        var details = fngAudit.describeChanges(schema, {
            contactList: { _t: 'a', '1': [{ _id: '6b0000000000000000000001', contact: '6b0000000000000000034907', relationship: 'GP', pin: '1234' }] }
        });
        assert.equal(details.length, 1);
        assert.equal(details[0].label, 'Contact List #2');
        assert.equal(details[0].kind, 'added');
        assert.deepEqual(details[0].to.fields, [
            { label: 'Contact', value: '6b0000000000000000034907', type: 'ObjectId', ref: 'person' },
            { label: 'Relationship to Client', value: 'GP', type: 'String', ref: undefined }
        ]);
    });
    it('describes a change within an array item and a removed item', function () {
        var details = fngAudit.describeChanges(schema, {
            contactList: { _t: 'a', '0': { relationship: ['Son', 'Nephew'] }, '_2': [{ relationship: 'Friend' }, 0, 0], '_3': ['', 1, 3] }
        });
        assert.equal(details.length, 2);
        assert.equal(details[0].label, 'Contact List #1 Relationship to Client');
        assert.equal(details[0].path, 'contactList.1.relationship');
        assert.equal(details[0].from.value, 'Son');
        assert.equal(details[0].to.value, 'Nephew');
        assert.equal(details[1].label, 'Contact List #3');
        assert.equal(details[1].kind, 'removed');
    });
    it('describes primitive array changes', function () {
        var details = fngAudit.describeChanges(schema, { tags: { _t: 'a', '0': ['new'], '_0': ['old', 0, 0] } });
        assert.deepEqual(details.map(function (d) { return [d.label, d.kind]; }), [['Tags #1', 'added'], ['Tags #1', 'removed']]);
    });
    it('decodes a long-text diff', function () {
        var diff = '@@ -1,8 +1,9 @@\n Face \n-mask\n+gloves\n s mu\n';
        var details = fngAudit.describeChanges(schema, { client: { allergies: [diff, 0, 2] } });
        assert.equal(details[0].kind, 'text');
        assert.deepEqual(details[0].textDiff, [
            { op: '=', text: 'Face ' }, { op: '-', text: 'mask' }, { op: '+', text: 'gloves' }, { op: '=', text: 's mu' }
        ]);
    });
    it('copes with no schema', function () {
        var details = fngAudit.describeChanges(undefined, { someField: [1, 2] });
        assert.equal(details[0].label, 'Some Field');
    });
});
describe('describeChanges with nested objects', function () {
    it('labels the fields of a removed nested object from the parent schema', function () {
        var schema = new mongoose.Schema({ sysUserData: { contextOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'organisation', form: { label: 'Context' } } } });
        var details = fngAudit.describeChanges(schema, { sysUserData: [{ contextOrgId: '5a0329454fb44007634b987c' }, 0, 0] });
        assert.deepEqual(details[0].from.fields, [{ label: 'Context', value: '5a0329454fb44007634b987c', type: 'ObjectId', ref: 'organisation' }]);
    });
});
describe('recordVisible and the history routes', function () {
    var _this = this;
    var mine = new mongoose.Types.ObjectId();
    var theirs = new mongoose.Types.ObjectId();
    var gone = new mongoose.Types.ObjectId();
    var routes = {};
    var findFunc;
    var auditFindFunc; // undefined: the audit resource has no findFunc
    var fng = {
        mongoose: mongoose,
        options: {},
        app: { get: function (path, handler) { routes[path] = handler; } },
        getResource: function (name) { return name === 'test' ? { resourceName: 'test', model: Test, options: {} } :
            name === 'audit' && auditFindFunc !== undefined ? { resourceName: 'audit', model: fngAudit.Audit, options: { findFunc: function () { } } } : undefined; },
        getResourceFromCollection: function () { return ({ resourceName: 'test', model: Test, options: {} }); },
        extractTimestampFromMongoID: function (id) { return new Date(parseInt(id.toString().substring(0, 8), 16) * 1000); },
        doFindFuncPromise: function (req, resource) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
            return [2 /*return*/, resource.resourceName === 'audit' ? auditFindFunc : findFunc];
        }); }); },
    };
    function call(path, params) {
        return new Promise(function (resolve) {
            var res = {
                status: function (code) { res.code = code; return res; },
                send: function (body) { resolve({ status: res.code, body: body }); },
            };
            routes[path]({ params: params }, res);
        });
    }
    before(function () {
        return __awaiter(this, void 0, void 0, function () {
            var _i, _a, id, doc;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([Test.deleteMany({}), fngAudit.Audit.deleteMany({})])];
                    case 1:
                        _b.sent();
                        return [4 /*yield*/, Test.create([{ _id: mine, aString: 'mine' }, { _id: theirs, aString: 'theirs' }])];
                    case 2:
                        _b.sent();
                        _i = 0, _a = [mine, theirs];
                        _b.label = 3;
                    case 3:
                        if (!(_i < _a.length)) return [3 /*break*/, 7];
                        id = _a[_i];
                        return [4 /*yield*/, Test.findById(id)];
                    case 4:
                        doc = _b.sent();
                        doc.set({ aString: 'changed' });
                        return [4 /*yield*/, doc.save()];
                    case 5:
                        _b.sent();
                        _b.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 3];
                    case 7:
                        fngAudit.controller(fng, function (_options, array) { return array; }, {});
                        return [2 /*return*/];
                }
            });
        });
    });
    beforeEach(function () {
        findFunc = null;
        auditFindFunc = undefined;
    });
    after(function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.all([Test.deleteMany({}), fngAudit.Audit.deleteMany({})])];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    });
    it('allows any record when the resource has no findFunc', function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        _b = (_a = assert).isTrue;
                        return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, theirs.toString())];
                    case 1:
                        _b.apply(_a, [_e.sent()]);
                        _d = (_c = assert).isTrue;
                        return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, gone.toString())];
                    case 2:
                        _d.apply(_c, [_e.sent()]);
                        return [2 /*return*/];
                }
            });
        });
    });
    it('allows only records the findFunc matches', function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b, _c, _d, _e, _f;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        findFunc = { _id: mine };
                        _b = (_a = assert).isTrue;
                        return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, mine.toString())];
                    case 1:
                        _b.apply(_a, [_g.sent()]);
                        _d = (_c = assert).isFalse;
                        return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, theirs.toString())];
                    case 2:
                        _d.apply(_c, [_g.sent()]);
                        _f = (_e = assert).isFalse;
                        return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, gone.toString())];
                    case 3:
                        _f.apply(_e, [_g.sent()]);
                        return [2 /*return*/];
                }
            });
        });
    });
    describe('a deleted record', function () {
        var deleted;
        before(function () {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            deleted = new mongoose.Types.ObjectId();
                            return [4 /*yield*/, fngAudit.Audit.create({ c: 'test', cId: deleted, op: 'delete', xtra: { org: 'orgA' } })];
                        case 1:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('is visible when the audit findFunc lets the user see its audit rows', function () {
            return __awaiter(this, void 0, void 0, function () {
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            findFunc = { _id: mine };
                            auditFindFunc = { 'xtra.org': { $in: ['orgA'] } };
                            _b = (_a = assert).isTrue;
                            return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, deleted.toString())];
                        case 1:
                            _b.apply(_a, [_c.sent()]);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('is visible to a user the audit findFunc does not restrict', function () {
            return __awaiter(this, void 0, void 0, function () {
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            findFunc = { _id: mine };
                            auditFindFunc = null;
                            _b = (_a = assert).isTrue;
                            return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, deleted.toString())];
                        case 1:
                            _b.apply(_a, [_c.sent()]);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('is hidden from a user whose audit findFunc excludes its audit rows', function () {
            return __awaiter(this, void 0, void 0, function () {
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            findFunc = { _id: mine };
                            auditFindFunc = { 'xtra.org': { $in: ['orgB'] } };
                            _b = (_a = assert).isFalse;
                            return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, deleted.toString())];
                        case 1:
                            _b.apply(_a, [_c.sent()]);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('is hidden when there is no audit findFunc to go by', function () {
            return __awaiter(this, void 0, void 0, function () {
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            findFunc = { _id: mine };
                            _b = (_a = assert).isFalse;
                            return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, deleted.toString())];
                        case 1:
                            _b.apply(_a, [_c.sent()]);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it('does not open up a record that exists but is hidden', function () {
            return __awaiter(this, void 0, void 0, function () {
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            findFunc = { _id: mine };
                            auditFindFunc = null;
                            _b = (_a = assert).isFalse;
                            return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, theirs.toString())];
                        case 1:
                            _b.apply(_a, [_c.sent()]);
                            return [2 /*return*/];
                    }
                });
            });
        });
    });
    it('is not fooled by a findFunc that uses _id itself', function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        findFunc = { _id: theirs };
                        _b = (_a = assert).isFalse;
                        return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, mine.toString())];
                    case 1:
                        _b.apply(_a, [_c.sent()]);
                        return [2 /*return*/];
                }
            });
        });
    });
    it('refuses an id that is not an ObjectId', function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _b = (_a = assert).isFalse;
                        return [4 /*yield*/, fngAudit.recordVisible(fng, fng.getResource('test'), {}, 'nonsense')];
                    case 1:
                        _b.apply(_a, [_c.sent()]);
                        return [2 /*return*/];
                }
            });
        });
    });
    var _loop_1 = function (path, extra) {
        it("".concat(path, " returns the trail of a visible record"), function () {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            findFunc = { _id: mine };
                            return [4 /*yield*/, call(path, __assign({ model: 'test', id: mine.toString() }, extra))];
                        case 1:
                            r = _a.sent();
                            assert.equal(r.status, 200);
                            assert.exists(r.body);
                            return [2 /*return*/];
                    }
                });
            });
        });
        it("".concat(path, " says 404 for a record the findFunc hides"), function () {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            findFunc = { _id: mine };
                            return [4 /*yield*/, call(path, __assign({ model: 'test', id: theirs.toString() }, extra))];
                        case 1:
                            r = _a.sent();
                            assert.equal(r.status, 404);
                            assert.notInclude(JSON.stringify(r.body), 'theirs');
                            return [2 /*return*/];
                    }
                });
            });
        });
        it("".concat(path, " says 404 for an unknown model"), function () {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, call(path, __assign({ model: 'nothing', id: mine.toString() }, extra))];
                        case 1:
                            r = _a.sent();
                            assert.equal(r.status, 404);
                            return [2 /*return*/];
                    }
                });
            });
        });
    };
    for (var _i = 0, _a = [[':model/:id/history', {}], [':model/:id/changes', {}], [':model/:id/version/:version', { version: '0' }]]; _i < _a.length; _i++) {
        var _b = _a[_i], path = _b[0], extra = _b[1];
        _loop_1(path, extra);
    }
});
//# sourceMappingURL=test.js.map