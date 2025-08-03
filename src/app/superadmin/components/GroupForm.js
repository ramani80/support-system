'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X } from "lucide-react";
import { Formik, Form, ErrorMessage } from 'formik'; // Import Formik components
import { groupValidationSchema } from '../lib/validationSchemas'; // Import the schema

const businessHoursOptions = [
  'General working hours',
  '24/7 Support',
  'Business hours (9 AM - 6 PM)',
  'Extended hours (8 AM - 10 PM)',
  'Weekend only',
  'Weekdays only'
];

const GroupForm = ({
  open,
  onClose,
  onSubmit,
  initialData = null,
  isEditing = false,
  loading = false
}) => {

  const initialFormikValues = {
    name: initialData?.name || '',
    description: initialData?.description || '',
    businessHours: initialData?.businessHours || 'General working hours',
    addAgentsInNextStep: false
  };

  const handleClose = (resetForm) => {
    resetForm(); // Reset Formik form state
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}> {/* Use onClose directly */}
      <DialogContent className="max-w-lg bg-white/95 p-0 overflow-hidden rounded-2xl shadow-[0_0_40px_-15px_rgba(0,0,0,0.2)]">
        <div className="flex flex-col max-h-[85vh] overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4">
            <DialogTitle className="text-xl font-semibold text-gray-800 flex items-center justify-between">
              {isEditing ? 'Edit Group' : 'New Group'}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full hover:bg-gray-50/80"
                onClick={onClose} // Simplified close handler
                type="button"
              >
                <X className="h-4 w-4 text-gray-500" />
              </Button>
            </DialogTitle>
          </DialogHeader>

          <Formik
            initialValues={initialFormikValues}
            validationSchema={groupValidationSchema}
            enableReinitialize={true} // Crucial for edit mode
            onSubmit={(values, { setSubmitting, resetForm }) => {
              onSubmit(values);
              setSubmitting(false);
              // Do not reset form here if you want to keep the dialog open or handle redirection externally
              // If you want to close and reset after successful submission, call handleClose(resetForm) here
            }}
          >
            {({ values, handleChange, handleBlur, setFieldValue, isSubmitting, errors, touched, resetForm }) => (
              <Form>
                <div className="px-6 py-4 space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name<span className="text-red-500">*</span></Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="e.g. Refund group"
                      value={values.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full px-4 py-2.5 rounded-xl bg-white shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] border ${
                        touched.name && errors.name ? 'border-red-200 bg-red-50/20' : 'border-gray-100'
                      } focus:border-blue-300 focus:ring-2 focus:ring-blue-100/50 transition-all hover:border-gray-200`}
                    />
                    <ErrorMessage name="name" component="p" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="e.g. This group will answer all queries related to refunds."
                      value={values.description}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="w-full min-h-[100px] rounded-xl bg-white shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] border border-gray-100 px-4 py-3 text-sm placeholder:text-gray-400 focus:border-blue-300 focus:ring-2 focus:ring-blue-100/50 transition-all hover:border-gray-200"
                    />
                    <ErrorMessage name="description" component="p" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessHours">Business Hours<span className="text-red-500">*</span></Label>
                    <Select
                      value={values.businessHours}
                      onValueChange={(value) => setFieldValue('businessHours', value)}
                      onBlur={() => handleBlur({ target: { name: 'businessHours' } })}
                    >
                      <SelectTrigger
                        id="businessHours"
                        className="w-full bg-white border-gray-100 rounded-xl h-11 px-4 hover:bg-gray-50/50"
                      >
                        <SelectValue placeholder="Select business hours" />
                      </SelectTrigger>
                      <SelectContent
                        className="bg-white/95 border-none shadow-lg rounded-lg overflow-hidden"
                        position="popper"
                        sideOffset={5}
                      >
                        <ScrollArea className="h-[200px] pr-2">
                          {businessHoursOptions.map((option) => (
                            <SelectItem
                              key={option}
                              value={option}
                              className="rounded-md focus:bg-gray-50 hover:bg-gray-50 cursor-pointer py-2.5 px-3 my-0.5"
                            >
                              {option}
                            </SelectItem>
                          ))}
                        </ScrollArea>
                      </SelectContent>
                    </Select>
                    <ErrorMessage name="businessHours" component="p" className="text-sm text-red-500 mt-1" />
                  </div>

                  {!isEditing && (
                    <div className="flex items-center space-x-2 pt-2">
                      <Checkbox
                        id="addAgents"
                        checked={values.addAgentsInNextStep}
                        onCheckedChange={(checked) =>
                          setFieldValue('addAgentsInNextStep', checked)
                        }
                        className="rounded border-gray-200 text-blue-500 focus:ring-blue-100"
                      />
                      <Label
                        htmlFor="addAgents"
                        className="text-sm text-gray-600 font-normal cursor-pointer"
                      >
                        Add agents in the next step
                      </Label>
                    </div>
                  )}
                </div>

                <DialogFooter className="px-6 py-4 bg-gray-50/50 border-t border-gray-100">
                  <div className="flex justify-end gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleClose(resetForm)} // Pass resetForm to close handler
                      className="px-4 py-2 rounded-xl border border-gray-100 hover:bg-gray-50/80 hover:border-gray-200 transition-all"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || isSubmitting}
                      className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white border-0 shadow-[0_8px_25px_-8px_rgba(59,130,246,0.5)] hover:shadow-[0_8px_25px_-5px_rgba(59,130,246,0.6)] transition-all disabled:opacity-50 disabled:cursor-not-allowed min-w-[80px]"
                    >
                      {loading || isSubmitting ? 'Saving...' : (isEditing ? 'Update' : 'Create')}
                    </Button>
                  </div>
                </DialogFooter>
              </Form>
            )}
          </Formik>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GroupForm;